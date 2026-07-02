using System.ComponentModel.DataAnnotations;

namespace TaskFlow.API.DTOs.Tasks;

public class SetTaskPriorityRequestDto
{
    [Required]
    public string Priority { get; set; } = string.Empty;
}
