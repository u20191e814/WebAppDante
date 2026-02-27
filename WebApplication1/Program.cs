using Microsoft.Extensions.Logging;
using Serilog;
using Serilog.Events;

var builder = WebApplication.CreateBuilder(args);
Log.Logger = new LoggerConfiguration()
    .MinimumLevel.Information()
    .MinimumLevel.Override("Microsoft", LogEventLevel.Warning)
    .MinimumLevel.Override("System", LogEventLevel.Warning)
    .Filter.ByIncludingOnly(evt => evt.MessageTemplate.Text.Contains("400") || evt.MessageTemplate.Text.StartsWith("App"))
    .WriteTo.File( builder.Configuration.GetValue<string>("pathlog") +"/web-.txt", rollingInterval: RollingInterval.Day, retainedFileCountLimit: builder.Configuration.GetValue<int>("FileCountLimit"))
    .CreateLogger();


builder.Host.UseSerilog();
// Add services to the container.
builder.Services.AddControllersWithViews();
builder.Services.AddSession(s => 
{
    s.IdleTimeout = TimeSpan.FromMinutes(20);
    s.Cookie.HttpOnly = true;
    s.Cookie.IsEssential = true;
});

//builder.Host.UseSerilog((hostingContext, loggerConfig) =>
//{
//    loggerConfig.ReadFrom.Configuration(hostingContext.Configuration);
//});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
}
app.UseSession();
app.UseStaticFiles();

app.UseRouting();

app.UseAuthorization();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=IniciarSesion}");

app.Run();
