using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskFlow.API.DTOs.Projects;
using TaskFlow.API.Interfaces;

namespace TaskFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProjectsController(IProjectService projectService) : ControllerBase
{
    private readonly IProjectService _projectService = projectService;

    [HttpPost]
    public async Task<ActionResult<ProjectResponseDto>> Create(CreateProjectRequestDto request)
    {
        if (!TryGetCurrentUserId(out var userId))
        {
            return Unauthorized(new { message = "Invalid user token." });
        }

        var project = await _projectService.CreateAsync(userId, request);
        return CreatedAtAction(nameof(GetById), new { id = project.Id }, project);
    }

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<ProjectResponseDto>>> GetAll([FromQuery] bool includeArchived = false)
    {
        var projects = await _projectService.GetAllAsync(includeArchived);
        return Ok(projects);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ProjectResponseDto>> GetById(int id)
    {
        var project = await _projectService.GetByIdAsync(id);
        return project is null ? NotFound(new { message = "Project not found." }) : Ok(project);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<ProjectResponseDto>> Update(int id, UpdateProjectRequestDto request)
    {
        if (!TryGetCurrentUserId(out var userId))
        {
            return Unauthorized(new { message = "Invalid user token." });
        }

        var userRole = User.FindFirstValue(ClaimTypes.Role) ?? string.Empty;

        try
        {
            var project = await _projectService.UpdateAsync(id, userId, userRole, request);
            return project is null ? NotFound(new { message = "Project not found or archived." }) : Ok(project);
        }
        catch (UnauthorizedAccessException ex)
        {
            return ForbidWithMessage(ex.Message);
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
            var archived = await _projectService.ArchiveAsync(id, userId, userRole);
            return archived
                ? Ok(new { message = "Project archived successfully." })
                : NotFound(new { message = "Project not found or already archived." });
        }
        catch (UnauthorizedAccessException ex)
        {
            return ForbidWithMessage(ex.Message);
        }
    }

    private bool TryGetCurrentUserId(out int userId)
    {
        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return int.TryParse(userIdValue, out userId);
    }

    private ActionResult ForbidWithMessage(string message)
    {
        return StatusCode(StatusCodes.Status403Forbidden, new { message });
    }
}
