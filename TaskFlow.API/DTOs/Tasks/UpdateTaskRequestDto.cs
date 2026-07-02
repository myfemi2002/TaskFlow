using System.ComponentModel.DataAnnotations;

namespace TaskFlow.API.DTOs.Tasks;

public class UpdateTaskRequestDto
{
    [Required]
    [MaxLength(150)]
    public string Title { get; set; } = string.Empty;

    [MaxLength(2000)]
    public string? Description { get; set; }

    public int? AssignedToUserId { get; set; }

    public DateTime? DueDate { get; set; }

    [Required]
    public string Status { get; set; } = string.Empty;

    [Required]
    public string Priority { get; set; } = string.Empty;
}
