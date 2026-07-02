namespace TaskFlow.API.Models;

public static class TaskPriorities
{
    public const string Low = "Low";
    public const string Medium = "Medium";
    public const string High = "High";
    public const string Urgent = "Urgent";

    public static readonly string[] All = [Low, Medium, High, Urgent];
}
