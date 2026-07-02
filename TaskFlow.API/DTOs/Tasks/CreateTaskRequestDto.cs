using System.ComponentModel.DataAnnotations;
using TaskFlow.API.Models;

namespace TaskFlow.API.DTOs.Tasks;

public class CreateTaskRequestDto
{
    [Required]
    [MaxLength(150)]
    public string Title { get; set; } = string.Empty;

    [MaxLength(2000)]
    public string? Description { get; set; }

    [Required]
    public int ProjectId { get; set; }

    public int? AssignedToUserId { get; set; }

    public DateTime? DueDate { get; set; }

    public string Status { get; set; } = TaskStatuses.Todo;

    public string Priority { get; set; } = TaskPriorities.Medium;
}
