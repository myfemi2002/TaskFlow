using System.ComponentModel.DataAnnotations;

namespace TaskFlow.API.DTOs.Tasks;

public class UpdateTaskStatusRequestDto
{
    [Required]
    public string Status { get; set; } = string.Empty;
}
