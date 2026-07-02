using TaskFlow.API.DTOs.Dashboard;

namespace TaskFlow.API.Interfaces;

public interface IDashboardService
{
    Task<DashboardStatsResponseDto> GetStatsAsync();
}
