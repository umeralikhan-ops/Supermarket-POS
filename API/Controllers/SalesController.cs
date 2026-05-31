using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using API.Data;
using API.Models;

namespace API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SalesController : ControllerBase
{
    private readonly AppDbContext _db;

    public SalesController(AppDbContext db) => _db = db;

    // GET /api/sales
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var sales = await _db.Sales
            .OrderByDescending(s => s.SaleDate)
            .Select(s => new
            {
                s.Id,
                s.SaleDate,
                s.TotalAmount,
                ItemCount = s.SaleItems.Count
            })
            .ToListAsync();

        return Ok(sales);
    }

    // GET /api/sales/{id}
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var sale = await _db.Sales
            .Include(s => s.SaleItems)
                .ThenInclude(si => si.Product)
            .FirstOrDefaultAsync(s => s.Id == id);

        if (sale is null) return NotFound();

        var dto = new SaleDto(
            sale.Id,
            sale.SaleDate,
            sale.TotalAmount,
            sale.SaleItems.Select(si => new SaleItemDto(
                si.ProductId,
                si.Product.Name,
                si.Quantity,
                si.Price
            )).ToList()
        );

        return Ok(dto);
    }

    // POST /api/sales
    [HttpPost]
    public async Task<IActionResult> CreateSale([FromBody] SaleRequest request)
    {
        if (request.Items is null || request.Items.Count == 0)
            return BadRequest(new { message = "Cart is empty." });

        // Load products and validate stock
        var productIds = request.Items.Select(i => i.ProductId).Distinct().ToList();
        var products   = await _db.Products
            .Where(p => productIds.Contains(p.Id))
            .ToDictionaryAsync(p => p.Id);

        var saleItems  = new List<SaleItem>();
        decimal total  = 0;

        foreach (var item in request.Items)
        {
            if (!products.TryGetValue(item.ProductId, out var product))
                return BadRequest(new { message = $"Product ID {item.ProductId} not found." });

            if (item.Quantity <= 0)
                return BadRequest(new { message = $"Quantity for '{product.Name}' must be > 0." });

            if (product.Quantity < item.Quantity)
                return BadRequest(new { message = $"Insufficient stock for '{product.Name}'. Available: {product.Quantity}." });

            saleItems.Add(new SaleItem
            {
                ProductId = product.Id,
                Quantity  = item.Quantity,
                Price     = product.Price
            });

            total             += product.Price * item.Quantity;
            product.Quantity  -= item.Quantity;
        }

        var sale = new Sale
        {
            SaleDate    = DateTime.UtcNow,
            TotalAmount = total,
            SaleItems   = saleItems
        };

        _db.Sales.Add(sale);
        await _db.SaveChangesAsync();

        return Ok(new { sale.Id, sale.TotalAmount, sale.SaleDate });
    }
}
