using Microsoft.EntityFrameworkCore;
using TaskFlow.API.Data;
using TaskFlow.API.DTOs.Projects;
using TaskFlow.API.Interfaces;
using TaskFlow.API.Models;

namespace TaskFlow.API.Services;

public class ProjectService(AppDbContext dbContext) : IProjectService
{
    private readonly AppDbContext _dbContext = dbContext;

    public async Task<ProjectResponseDto> CreateAsync(int userId, CreateProjectRequestDto request)
    {
        var owner = await _dbContext.Users.FindAsync(userId)
            ?? throw new InvalidOperationException("Owner user was not found.");

        var project = new Project
        {
            Name = request.Name.Trim(),
            Description = request.Description?.Trim(),
            OwnerId = userId
        };

        _dbContext.Projects.Add(project);
        await _dbContext.SaveChangesAsync();

        return MapProject(project, owner.FullName);
    }

    public async Task<IReadOnlyList<ProjectResponseDto>> GetAllAsync(bool includeArchived)
    {
        var query = _dbContext.Projects
            .AsNoTracking()
            .Include(p => p.Owner)
            .AsQueryable();

        if (!includeArchived)
        {
            query = query.Where(p => !p.IsArchived);
        }

        return await query
            .OrderByDescending(p => p.CreatedAt)
            .Select(p => MapProject(p, p.Owner != null ? p.Owner.FullName : string.Empty))
            .ToListAsync();
    }

    public async Task<ProjectResponseDto?> GetByIdAsync(int id)
    {
        return await _dbContext.Projects
            .AsNoTracking()
            .Include(p => p.Owner)
            .Where(p => p.Id == id)
            .Select(p => MapProject(p, p.Owner != null ? p.Owner.FullName : string.Empty))
            .FirstOrDefaultAsync();
    }

    public async Task<ProjectResponseDto?> UpdateAsync(int id, int userId, string userRole, UpdateProjectRequestDto request)
    {
        var project = await _dbContext.Projects
            .Include(p => p.Owner)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (project is null || project.IsArchived)
        {
            return null;
        }

        if (!CanManageProject(project, userId, userRole))
        {
            throw new UnauthorizedAccessException("You are not allowed to update this project.");
        }

        project.Name = request.Name.Trim();
        project.Description = request.Description?.Trim();
        project.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync();

        return MapProject(project, project.Owner?.FullName ?? string.Empty);
    }

    public async Task<bool> ArchiveAsync(int id, int userId, string userRole)
    {
        var project = await _dbContext.Projects.FirstOrDefaultAsync(p => p.Id == id);

        if (project is null || project.IsArchived)
        {
            return false;
        }

        if (!CanManageProject(project, userId, userRole))
        {
            throw new UnauthorizedAccessException("You are not allowed to archive this project.");
        }

        project.IsArchived = true;
        project.ArchivedAt = DateTime.UtcNow;
        project.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync();
        return true;
    }

    private static bool CanManageProject(Project project, int userId, string userRole)
    {
        return project.OwnerId == userId ||
               userRole is UserRoles.Admin or UserRoles.Manager;
    }

    private static ProjectResponseDto MapProject(Project project, string ownerName)
    {
        return new ProjectResponseDto
        {
            Id = project.Id,
            Name = project.Name,
            Description = project.Description,
            OwnerId = project.OwnerId,
            OwnerName = ownerName,
            IsArchived = project.IsArchived,
            CreatedAt = project.CreatedAt,
            UpdatedAt = project.UpdatedAt,
            ArchivedAt = project.ArchivedAt
        };
    }
}
