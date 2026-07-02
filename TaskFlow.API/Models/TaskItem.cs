using System.ComponentModel.DataAnnotations;

namespace TaskFlow.API.Models;

public class TaskItem
{
    public int Id { get; set; }

    [Required]
    [MaxLength(150)]
    public string Title { get; set; } = string.Empty;

    [MaxLength(2000)]
    public string? Description { get; set; }

    [Required]
    [MaxLength(50)]
    public string Status { get; set; } = TaskStatuses.Todo;

    public int ProjectId { get; set; }
    public Project? Project { get; set; }

    public int? AssignedToUserId { get; set; }
    public User? AssignedToUser { get; set; }

    [Required]
    [MaxLength(20)]
    public string Priority { get; set; } = TaskPriorities.Medium;

    public DateTime? DueDate { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
    public bool IsArchived { get; set; }
    public DateTime? ArchivedAt { get; set; }

    public ICollection<Comment> Comments { get; set; } = new List<Comment>();
}
