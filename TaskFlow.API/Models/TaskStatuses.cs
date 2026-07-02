namespace TaskFlow.API.Models;

public static class TaskStatuses
{
    public const string Todo = "Todo";
    public const string InProgress = "InProgress";
    public const string Review = "Review";
    public const string Done = "Done";

    public static readonly string[] All = [Todo, InProgress, Review, Done];
}
