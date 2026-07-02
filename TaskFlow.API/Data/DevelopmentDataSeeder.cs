using Microsoft.EntityFrameworkCore;
using TaskFlow.API.Models;

namespace TaskFlow.API.Data;

public static class DevelopmentDataSeeder
{
    public static async Task SeedAsync(IServiceProvider services)
    {
        await using var scope = services.CreateAsyncScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        if (await dbContext.Users.AnyAsync())
        {
            return;
        }

        var admin = new User
        {
            FullName = "System Admin",
            Email = "admin@taskflow.local",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Password123!"),
            Role = UserRoles.Admin
        };

        var manager = new User
        {
            FullName = "Project Manager",
            Email = "manager@taskflow.local",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Password123!"),
            Role = UserRoles.Manager
        };

        var employee = new User
        {
            FullName = "Team Member",
            Email = "employee@taskflow.local",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Password123!"),
            Role = UserRoles.Employee
        };

        dbContext.Users.AddRange(admin, manager, employee);
        await dbContext.SaveChangesAsync();

        var project = new Project
        {
            Name = "TaskFlow Launch",
            Description = "Sample project for Swagger and API testing.",
            OwnerId = manager.Id
        };

        dbContext.Projects.Add(project);
        await dbContext.SaveChangesAsync();

        var tasks = new[]
        {
            new TaskItem
            {
                Title = "Set up API authentication",
                Description = "Verify register and login endpoints.",
                ProjectId = project.Id,
                AssignedToUserId = admin.Id,
                Status = TaskStatuses.Done,
                Priority = TaskPriorities.High,
                DueDate = DateTime.UtcNow.AddDays(-1)
            },
            new TaskItem
            {
                Title = "Prepare project board",
                Description = "Create sample projects and validate CRUD.",
                ProjectId = project.Id,
                AssignedToUserId = manager.Id,
                Status = TaskStatuses.InProgress,
                Priority = TaskPriorities.Medium,
                DueDate = DateTime.UtcNow.AddDays(3)
            },
            new TaskItem
            {
                Title = "Review task workflow",
                Description = "Check task assignment and dashboard totals.",
                ProjectId = project.Id,
                AssignedToUserId = employee.Id,
                Status = TaskStatuses.Review,
                Priority = TaskPriorities.Urgent,
                DueDate = DateTime.UtcNow.AddDays(-2)
            },
            new TaskItem
            {
                Title = "Document API usage",
                Description = "Use Swagger UI to test all key endpoints.",
                ProjectId = project.Id,
                AssignedToUserId = employee.Id,
                Status = TaskStatuses.Todo,
                Priority = TaskPriorities.Low,
                DueDate = DateTime.UtcNow.AddDays(5)
            }
        };

        dbContext.TaskItems.AddRange(tasks);
        await dbContext.SaveChangesAsync();
    }
}
