using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskFlow.API.DTOs.Tasks;
using TaskFlow.API.Interfaces;

namespace TaskFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TasksController(ITaskService taskService) : ControllerBase
{
    private readonly ITaskService _taskService = taskService;

    [HttpPost]
    public async Task<ActionResult<TaskResponseDto>> Create(CreateTaskRequestDto request)
    {
        if (!TryGetCurrentUserId(out var userId))
        {
            return Unauthorized(new { message = "Invalid user token." });
        }

        var userRole = User.FindFirstValue(ClaimTypes.Role) ?? string.Empty;

        try
        {
            var task = await _taskService.CreateAsync(userId, userRole, request);
            return CreatedAtAction(nameof(GetById), new { id = task.Id }, task);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (UnauthorizedAccessException ex)
        {
            return StatusCode(StatusCodes.Status403Forbidden, new { message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<TaskResponseDto>>> GetAll([FromQuery] int? projectId, [FromQuery] bool includeArchived = false)
    {
        var tasks = await _taskService.GetAllAsync(projectId, includeArchived);
        return Ok(tasks);
    }

    [HttpGet("my")]
    public async Task<ActionResult<IReadOnlyList<TaskResponseDto>>> GetMyTasks([FromQuery] bool includeArchived = false)
    {
        if (!TryGetCurrentUserId(out var userId))
        {
            return Unauthorized(new { message = "Invalid user token." });
        }

        var tasks = await _taskService.GetMyTasksAsync(userId, includeArchived);
        return Ok(tasks);
    }

    [HttpGet("project/{projectId:int}")]
    public async Task<ActionResult<IReadOnlyList<TaskResponseDto>>> GetProjectTasks(int projectId, [FromQuery] bool includeArchived = false)
    {
        var tasks = await _taskService.GetProjectTasksAsync(projectId, includeArchived);
        return Ok(tasks);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<TaskResponseDto>> GetById(int id)
    {
        var task = await _taskService.GetByIdAsync(id);
        return task is null ? NotFound(new { message = "Task not found." }) : Ok(task);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<TaskResponseDto>> Update(int id, UpdateTaskRequestDto request)
    {
        if (!TryGetCurrentUserId(out var userId))
        {
            return Unauthorized(new { message = "Invalid user token." });
        }

        var userRole = User.FindFirstValue(ClaimTypes.Role) ?? string.Empty;

        try
        {
            var task = await _taskService.UpdateAsync(id, userId, userRole, request);
            return task is null ? NotFound(new { message = "Task not found or archived." }) : Ok(task);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (UnauthorizedAccessException ex)
        {
            return StatusCode(StatusCodes.Status403Forbidden, new { message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Archive(int id)
    {
        if (!TryGetCurrentUserId(out var userId))
        {
            return Unauthorized(new { message = "Invalid user token." });
        }

        var userRole = User.FindFirstValue(ClaimTypes.Role) ?? string.Empty;

        try
        {
            var archived = await _taskService.ArchiveAsync(id, userId, userRole);
            return archived
                ? Ok(new { message = "Task archived successfully." })
                : NotFound(new { message = "Task not found or already archived." });
        }
        catch (UnauthorizedAccessException ex)
        {
            return StatusCode(StatusCodes.Status403Forbidden, new { message = ex.Message });
        }
    }

    [HttpPatch("{id:int}/status")]
    public async Task<ActionResult<TaskResponseDto>> UpdateStatus(int id, UpdateTaskStatusRequestDto request)
    {
        if (!TryGetCurrentUserId(out var userId))
        {
            return Unauthorized(new { message = "Invalid user token." });
        }

        var userRole = User.FindFirstValue(ClaimTypes.Role) ?? string.Empty;

        try
        {
            var task = await _taskService.UpdateStatusAsync(id, userId, userRole, request.Status);
            return task is null ? NotFound(new { message = "Task not found or archived." }) : Ok(task);
        }
        catch (UnauthorizedAccessException ex)
        {
            return StatusCode(StatusCodes.Status403Forbidden, new { message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPatch("{id:int}/assign")]
    public async Task<ActionResult<TaskResponseDto>> Assign(int id, AssignTaskRequestDto request)
    {
        if (!TryGetCurrentUserId(out var userId))
        {
            return Unauthorized(new { message = "Invalid user token." });
        }

        var userRole = User.FindFirstValue(ClaimTypes.Role) ?? string.Empty;

        try
        {
            var task = await _taskService.AssignAsync(id, userId, userRole, request.AssignedToUserId);
            return task is null ? NotFound(new { message = "Task not found or archived." }) : Ok(task);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (UnauthorizedAccessException ex)
        {
            return StatusCode(StatusCodes.Status403Forbidden, new { message = ex.Message });
        }
    }

    [HttpPatch("{id:int}/priority")]
    public async Task<ActionResult<TaskResponseDto>> SetPriority(int id, SetTaskPriorityRequestDto request)
    {
        if (!TryGetCurrentUserId(out var userId))
        {
            return Unauthorized(new { message = "Invalid user token." });
        }

        var userRole = User.FindFirstValue(ClaimTypes.Role) ?? string.Empty;

        try
        {
            var task = await _taskService.SetPriorityAsync(id, userId, userRole, request.Priority);
            return task is null ? NotFound(new { message = "Task not found or archived." }) : Ok(task);
        }
        catch (UnauthorizedAccessException ex)
        {
            return StatusCode(StatusCodes.Status403Forbidden, new { message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPatch("{id:int}/due-date")]
    public async Task<ActionResult<TaskResponseDto>> SetDueDate(int id, SetTaskDueDateRequestDto request)
    {
        if (!TryGetCurrentUserId(out var userId))
        {
            return Unauthorized(new { message = "Invalid user token." });
        }

        var userRole = User.FindFirstValue(ClaimTypes.Role) ?? string.Empty;

        try
        {
            var task = await _taskService.SetDueDateAsync(id, userId, userRole, request.DueDate);
            return task is null ? NotFound(new { message = "Task not found or archived." }) : Ok(task);
        }
        catch (UnauthorizedAccessException ex)
        {
            return StatusCode(StatusCodes.Status403Forbidden, new { message = ex.Message });
        }
    }

    private bool TryGetCurrentUserId(out int userId)
    {
        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return int.TryParse(userIdValue, out userId);
    }
}
