using TaskFlow.API.Models;

namespace TaskFlow.API.Interfaces;

public interface ITokenService
{
    string CreateToken(User user);
}
