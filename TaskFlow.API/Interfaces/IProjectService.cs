using TaskFlow.API.DTOs.Projects;

namespace TaskFlow.API.Interfaces;

public interface IProjectService
{
    Task<ProjectResponseDto> CreateAsync(int userId, CreateProjectRequestDto request);
    Task<IReadOnlyList<ProjectResponseDto>> GetAllAsync(bool includeArchived);
    Task<ProjectResponseDto?> GetByIdAsync(int id);
    Task<ProjectResponseDto?> UpdateAsync(int id, int userId, string userRole, UpdateProjectRequestDto request);
    Task<bool> ArchiveAsync(int id, int userId, string userRole);
}
