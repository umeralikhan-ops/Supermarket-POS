using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace API.Models;

public class User
{
    public int Id { get; set; }

    [Required, MaxLength(100)]
    public string Username { get; set; } = "";

    [Required, MaxLength(512)]
    public string PasswordHash { get; set; } = "";
}

public class Product
{
    public int Id { get; set; }

    [Required, MaxLength(200)]
    public string Name { get; set; } = "";

    [Column(TypeName = "decimal(10,2)")]
    public decimal Price { get; set; }

    public int Quantity { get; set; }
}

public class Sale
{
    public int Id { get; set; }
    public DateTime SaleDate { get; set; } = DateTime.UtcNow;

    [Column(TypeName = "decimal(10,2)")]
    public decimal TotalAmount { get; set; }

    public ICollection<SaleItem> SaleItems { get; set; } = new List<SaleItem>();
}

public class SaleItem
{
    public int Id { get; set; }
    public int SaleId { get; set; }
    public Sale Sale { get; set; } = null!;

    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;

    public int Quantity { get; set; }

    [Column(TypeName = "decimal(10,2)")]
    public decimal Price { get; set; }
}

// ── DTOs ─────────────────────────────────────────────────

public record LoginRequest(string Username, string Password);

public record LoginResponse(string Token, string Username);

public record ProductRequest(string Name, decimal Price, int Quantity);

public record CartItemRequest(int ProductId, int Quantity);

public record SaleRequest(List<CartItemRequest> Items);

public record SaleItemDto(int ProductId, string ProductName, int Quantity, decimal Price);

public record SaleDto(int Id, DateTime SaleDate, decimal TotalAmount, List<SaleItemDto> Items);

public record DashboardDto(int TotalProducts, int TotalSales, decimal TotalRevenue);
