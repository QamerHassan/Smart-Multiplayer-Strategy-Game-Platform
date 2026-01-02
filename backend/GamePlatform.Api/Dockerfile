FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY ["GamePlatform.Api.csproj", "."]
RUN dotnet restore "./GamePlatform.Api.csproj"
COPY . .
WORKDIR "/src/."
RUN dotnet build "GamePlatform.Api.csproj" -c Release -o /app/build

FROM build AS publish
RUN dotnet publish "GamePlatform.Api.csproj" -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
EXPOSE 8080
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "GamePlatform.Api.dll"]
