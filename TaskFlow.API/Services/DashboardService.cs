using Microsoft.EntityFrameworkCore;
using TaskFlow.API.Data;
using TaskFlow.API.DTOs.Dashboard;
using TaskFlow.API.Interfaces;
using TaskFlow.API.Models;

namespace TaskFlow.API.Services;

public class DashboardService(AppDbContext dbContext) : IDashboardService
{
    private readonly AppDbContext _dbContext = dbContext;

    public async Task<DashboardStatsResponseDto> GetStatsAsync()
    {
        var now = DateTime.UtcNow;

        var totalProjects = await _dbContext.Projects.CountAsync(p => !p.IsArchived);
        var totalTasks = await _dbContext.TaskItems.CountAsync(t => !t.IsArchived);
        var pendingTasks = await _dbContext.TaskItems.CountAsync(t =>
            !t.IsArchived &&
            (t.Status == TaskStatuses.Todo || t.Status == TaskStatuses.InProgress || t.Status == TaskStatuses.Review));
        var completedTasks = await _dbContext.TaskItems.CountAsync(t =>
            !t.IsArchived && t.Status == TaskStatuses.Done);
        var overdueTasks = await _dbContext.TaskItems.CountAsync(t =>
            !t.IsArchived &&
            t.DueDate.HasValue &&
            t.DueDate.Value < now &&
            t.Status != TaskStatuses.Done);

        return new DashboardStatsResponseDto
        {
            TotalProjects = totalProjects,
            TotalTasks = totalTasks,
            PendingTasks = pendingTasks,
            CompletedTasks = completedTasks,
            OverdueTasks = overdueTasks
        };
    }
}
