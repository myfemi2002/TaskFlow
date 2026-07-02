using System.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using TaskFlow.Web.Models;

namespace TaskFlow.Web.Controllers;

public class HomeController(IConfiguration configuration) : Controller
{
    private readonly IConfiguration _configuration = configuration;

    private AppPageViewModel BuildPageModel(string pageTitle, string pageName, string pageDescription)
    {
        return new AppPageViewModel
        {
            ApiBaseUrl = _configuration["ApiSettings:BaseUrl"] ?? "http://localhost:5167",
            PageTitle = pageTitle,
            PageName = pageName,
            PageDescription = pageDescription
        };
    }

    public IActionResult Index()
    {
        return RedirectToAction(nameof(Dashboard));
    }

    public IActionResult Dashboard()
    {
        return View(BuildPageModel(
            "Dashboard",
            "dashboard",
            "Live project and task totals from the TaskFlow API."));
    }

    public IActionResult Projects()
    {
        return View(BuildPageModel(
            "Projects",
            "projects",
            "Create projects and review the current project catalog from the API."));
    }

    public IActionResult Tasks()
    {
        return View(BuildPageModel(
            "Tasks",
            "tasks",
            "Create tasks, filter by project, and review assigned work."));
    }

    public IActionResult Privacy()
    {
        return View();
    }

    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult Error()
    {
        return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
    }
}
