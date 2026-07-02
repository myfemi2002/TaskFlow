using System.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using TaskFlow.Web.Models;

namespace TaskFlow.Web.Controllers;

public class HomeController(IConfiguration configuration) : Controller
{
    private readonly IConfiguration _configuration = configuration;

    public IActionResult Index()
    {
        var model = new HomeViewModel
        {
            ApiBaseUrl = _configuration["ApiSettings:BaseUrl"] ?? "http://localhost:5167"
        };

        return View(model);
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
