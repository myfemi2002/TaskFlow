using Microsoft.EntityFrameworkCore;
using TaskFlow.API.Data;
using TaskFlow.API.DTOs.Tasks;
using TaskFlow.API.Interfaces;
using TaskFlow.API.Models;

namespace TaskFlow.API.Services;

public class TaskService(AppDbContext dbContext) : ITaskService
{
    private readonly AppDbContext _dbContext = dbContext;

    public async Task<TaskResponseDto> CreateAsync(int userId, string userRole, CreateTaskRequestDto request)
    {
        var project = await _dbContext.Projects
            .AsNoTracking()
            .FirstOrDefaultAsync(p => p.Id == request.ProjectId);

        if (project is null || project.IsArchived)
        {
            throw new KeyNotFoundException("Project not found or archived.");
        }

        if (!CanManageProject(project, userId, userRole))
        {
            throw new UnauthorizedAccessException("You are not allowed to create tasks in this project.");
        }

        User? assignedUser = null;
        if (request.AssignedToUserId.HasValue)
        {
            assignedUser = await _dbContext.Users.FindAsync(request.AssignedToUserId.Value)
                ?? throw new KeyNotFoundException("Assigned user not found.");
        }

        var status = NormalizeStatus(request.Status);

        var taskItem = new TaskItem
        {
            Title = request.Title.Trim(),
            Description = request.Description?.Trim(),
            ProjectId = request.ProjectId,
            AssignedToUserId = request.AssignedToUserId,
            DueDate = request.DueDate,
            Status = status,
            Priority = NormalizePriority(request.Priority)
        };

        _dbContext.TaskItems.Add(taskItem);
        await _dbContext.SaveChangesAsync();

        return MapTask(taskItem, project.Name, assignedUser?.FullName);
    }

    public async Task<IReadOnlyList<TaskResponseDto>> GetAllAsync(int? projectId, bool includeArchived)
    {
        var query = _dbContext.TaskItems
            .AsNoTracking()
            .Include(t => t.Project)
            .Include(t => t.AssignedToUser)
            .AsQueryable();

        if (projectId.HasValue)
        {
            query = query.Where(t => t.ProjectId == projectId.Value);
        }

        if (!includeArchived)
        {
            query = query.Where(t => !t.IsArchived);
        }

        return await query
            .OrderByDescending(t => t.CreatedAt)
            .Select(t => MapTask(
                t,
                t.Project != null ? t.Project.Name : string.Empty,
                t.AssignedToUser != null ? t.AssignedToUser.FullName : null))
            .ToListAsync();
    }

    public async Task<IReadOnlyList<TaskResponseDto>> GetMyTasksAsync(int userId, bool includeArchived)
    {
        var query = _dbContext.TaskItems
            .AsNoTracking()
            .Include(t => t.Project)
            .Include(t => t.AssignedToUser)
            .Where(t => t.AssignedToUserId == userId);

        if (!includeArchived)
        {
            query = query.Where(t => !t.IsArchived);
        }

        return await query
            .OrderByDescending(t => t.CreatedAt)
            .Select(t => MapTask(
                t,
                t.Project != null ? t.Project.Name : string.Empty,
                t.AssignedToUser != null ? t.AssignedToUser.FullName : null))
            .ToListAsync();
    }

    public Task<IReadOnlyList<TaskResponseDto>> GetProjectTasksAsync(int projectId, bool includeArchived)
    {
        return GetAllAsync(projectId, includeArchived);
    }

    public async Task<TaskResponseDto?> GetByIdAsync(int id)
    {
        return await _dbContext.TaskItems
            .AsNoTracking()
            .Include(t => t.Project)
            .Include(t => t.AssignedToUser)
            .Where(t => t.Id == id)
            .Select(t => MapTask(
                t,
                t.Project != null ? t.Project.Name : string.Empty,
                t.AssignedToUser != null ? t.AssignedToUser.FullName : null))
            .FirstOrDefaultAsync();
    }

    public async Task<TaskResponseDto?> UpdateAsync(int id, int userId, string userRole, UpdateTaskRequestDto request)
    {
        var taskItem = await _dbContext.TaskItems
            .Include(t => t.Project)
            .Include(t => t.AssignedToUser)
            .FirstOrDefaultAsync(t => t.Id == id);

        if (taskItem is null || taskItem.IsArchived || taskItem.Project is null || taskItem.Project.IsArchived)
        {
            return null;
        }

        if (!CanManageTask(taskItem, userId, userRole))
        {
            throw new UnauthorizedAccessException("You are not allowed to update this task.");
        }

        User? assignedUser = null;
        if (request.AssignedToUserId.HasValue)
        {
            assignedUser = await _dbContext.Users.FindAsync(request.AssignedToUserId.Value)
                ?? throw new KeyNotFoundException("Assigned user not found.");
        }

        taskItem.Title = request.Title.Trim();
        taskItem.Description = request.Description?.Trim();
        taskItem.AssignedToUserId = request.AssignedToUserId;
        taskItem.DueDate = request.DueDate;
        taskItem.Status = NormalizeStatus(request.Status);
        taskItem.Priority = NormalizePriority(request.Priority);
        taskItem.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync();

        return MapTask(taskItem, taskItem.Project.Name, assignedUser?.FullName ?? taskItem.AssignedToUser?.FullName);
    }

    public async Task<TaskResponseDto?> UpdateStatusAsync(int id, int userId, string userRole, string status)
    {
        var taskItem = await LoadManageableTaskAsync(id);

        if (taskItem is null)
        {
            return null;
        }

        if (!CanManageTask(taskItem, userId, userRole))
        {
            throw new UnauthorizedAccessException("You are not allowed to update this task status.");
        }

        taskItem.Status = NormalizeStatus(status);
        taskItem.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync();

        return MapTask(taskItem, taskItem.Project!.Name, taskItem.AssignedToUser?.FullName);
    }

    public async Task<TaskResponseDto?> AssignAsync(int id, int userId, string userRole, int? assignedToUserId)
    {
        var taskItem = await LoadManageableTaskAsync(id);

        if (taskItem is null)
        {
            return null;
        }

        if (!CanManageTask(taskItem, userId, userRole))
        {
            throw new UnauthorizedAccessException("You are not allowed to assign this task.");
        }

        User? assignedUser = null;
        if (assignedToUserId.HasValue)
        {
            assignedUser = await _dbContext.Users.FindAsync(assignedToUserId.Value)
                ?? throw new KeyNotFoundException("Assigned user not found.");
        }

        taskItem.AssignedToUserId = assignedToUserId;
        taskItem.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync();

        return MapTask(taskItem, taskItem.Project!.Name, assignedUser?.FullName);
    }

    public async Task<TaskResponseDto?> SetPriorityAsync(int id, int userId, string userRole, string priority)
    {
        var taskItem = await LoadManageableTaskAsync(id);

        if (taskItem is null)
        {
            return null;
        }

        if (!CanManageTask(taskItem, userId, userRole))
        {
            throw new UnauthorizedAccessException("You are not allowed to set this task priority.");
        }

        taskItem.Priority = NormalizePriority(priority);
        taskItem.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync();

        return MapTask(taskItem, taskItem.Project!.Name, taskItem.AssignedToUser?.FullName);
    }

    public async Task<TaskResponseDto?> SetDueDateAsync(int id, int userId, string userRole, DateTime? dueDate)
    {
        var taskItem = await LoadManageableTaskAsync(id);

        if (taskItem is null)
        {
            return null;
        }

        if (!CanManageTask(taskItem, userId, userRole))
        {
            throw new UnauthorizedAccessException("You are not allowed to set this task due date.");
        }

        taskItem.DueDate = dueDate;
        taskItem.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync();

        return MapTask(taskItem, taskItem.Project!.Name, taskItem.AssignedToUser?.FullName);
    }

    public async Task<bool> ArchiveAsync(int id, int userId, string userRole)
    {
        var taskItem = await _dbContext.TaskItems
            .Include(t => t.Project)
            .FirstOrDefaultAsync(t => t.Id == id);

        if (taskItem is null || taskItem.IsArchived || taskItem.Project is null)
        {
            return false;
        }

        if (!CanManageTask(taskItem, userId, userRole))
        {
            throw new UnauthorizedAccessException("You are not allowed to archive this task.");
        }

        taskItem.IsArchived = true;
        taskItem.ArchivedAt = DateTime.UtcNow;
        taskItem.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync();
        return true;
    }

    private static bool CanManageProject(Project project, int userId, string userRole)
    {
        return project.OwnerId == userId || userRole is UserRoles.Admin or UserRoles.Manager;
    }

    private static bool CanManageTask(TaskItem taskItem, int userId, string userRole)
    {
        return taskItem.Project?.OwnerId == userId ||
               taskItem.AssignedToUserId == userId ||
               userRole is UserRoles.Admin or UserRoles.Manager;
    }

    private static string NormalizeStatus(string status)
    {
        var normalized = status.Trim();
        var matched = TaskStatuses.All.FirstOrDefault(s => s.Equals(normalized, StringComparison.OrdinalIgnoreCase));

        return matched ?? throw new ArgumentException("Invalid task status supplied.");
    }

    private static string NormalizePriority(string priority)
    {
        var normalized = priority.Trim();
        var matched = TaskPriorities.All.FirstOrDefault(p => p.Equals(normalized, StringComparison.OrdinalIgnoreCase));

        return matched ?? throw new ArgumentException("Invalid task priority supplied.");
    }

    private async Task<TaskItem?> LoadManageableTaskAsync(int id)
    {
        return await _dbContext.TaskItems
            .Include(t => t.Project)
            .Include(t => t.AssignedToUser)
            .FirstOrDefaultAsync(t => t.Id == id && !t.IsArchived);
    }

    private static TaskResponseDto MapTask(TaskItem taskItem, string projectName, string? assignedToUserName)
    {
        return new TaskResponseDto
        {
            Id = taskItem.Id,
            Title = taskItem.Title,
            Description = taskItem.Description,
            Status = taskItem.Status,
            Priority = taskItem.Priority,
            ProjectId = taskItem.ProjectId,
            ProjectName = projectName,
            AssignedToUserId = taskItem.AssignedToUserId,
            AssignedToUserName = assignedToUserName,
            IsArchived = taskItem.IsArchived,
            DueDate = taskItem.DueDate,
            CreatedAt = taskItem.CreatedAt,
            UpdatedAt = taskItem.UpdatedAt,
            ArchivedAt = taskItem.ArchivedAt
        };
    }
}
