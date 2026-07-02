using TaskFlow.API.DTOs.Tasks;

namespace TaskFlow.API.Interfaces;

public interface ITaskService
{
    Task<TaskResponseDto> CreateAsync(int userId, string userRole, CreateTaskRequestDto request);
    Task<IReadOnlyList<TaskResponseDto>> GetAllAsync(int? projectId, bool includeArchived);
    Task<IReadOnlyList<TaskResponseDto>> GetMyTasksAsync(int userId, bool includeArchived);
    Task<IReadOnlyList<TaskResponseDto>> GetProjectTasksAsync(int projectId, bool includeArchived);
    Task<TaskResponseDto?> GetByIdAsync(int id);
    Task<TaskResponseDto?> UpdateAsync(int id, int userId, string userRole, UpdateTaskRequestDto request);
    Task<TaskResponseDto?> UpdateStatusAsync(int id, int userId, string userRole, string status);
    Task<TaskResponseDto?> AssignAsync(int id, int userId, string userRole, int? assignedToUserId);
    Task<TaskResponseDto?> SetPriorityAsync(int id, int userId, string userRole, string priority);
    Task<TaskResponseDto?> SetDueDateAsync(int id, int userId, string userRole, DateTime? dueDate);
    Task<bool> ArchiveAsync(int id, int userId, string userRole);
}
