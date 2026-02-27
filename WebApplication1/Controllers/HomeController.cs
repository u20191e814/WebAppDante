using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using ServicioWeb_Entidades;
using ServicioWeb_Entidades.Clientes;
using ServicioWeb_Entidades.Deduccion;
using ServicioWeb_Entidades.Installs;
using ServicioWeb_Entidades.Notificacion;
using ServicioWeb_Entidades.Pagos;
using ServicioWeb_Entidades.Servicios;
using ServicioWeb_Entidades.Solicitud_Atencion;
using ServicioWeb_Entidades.Usuarios;
using System.Diagnostics;
using System.Globalization;
using System.Text;
using System.Text.Json;
using WebApplication1.Models;

namespace WebApplication1.Controllers
{
    public class HomeController : Controller
    {
        private readonly ILogger<HomeController> _logger;
        private readonly IConfiguration _config;
        public HomeController( IConfiguration _config ,ILogger<HomeController> logger)
        {
            this._config = _config;
            _logger = logger;
        }

        public IActionResult IniciarSesion()
        {
            _logger.LogInformation("App iniciado");
             
           
            return View();
        }
        public IActionResult Menu()
        {
            var tt = HttpContext.Session.GetString("data");
            if (!string.IsNullOrEmpty(tt))
            {
                ViewBag.Nombre = HttpContext.Session.GetString("Nombre");                 
                ViewBag.IsAdministrador = HttpContext.Session.GetString("IsAdministrador");
                ViewBag.Pk_user = HttpContext.Session.GetInt32("Pk_user");
                ViewBag.Apellidos =HttpContext.Session.GetString("Apellidos");
                return View();
            }
            else
            {
                return Redirect("IniciarSesion");
            }
            
        }
        public IActionResult RegistrarUsuario()
        {
            return View();
        }
        
        [HttpPost]
        public JsonResult insertBilling(BillInput billupdate, string datajson)
        {
            try
            {
                if (billupdate.comprobante==null)
                {
                    billupdate.comprobante = "";
                }
                string? TokenBearer = HttpContext.Session.GetString("TokenBearer");

                string url = _config["Api_url"] + "/api/pagos/getNroRecibo";
                HttpClient client = new HttpClient();
                client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
                var tarea1 = client.GetAsync(url);
                tarea1.Wait();

                var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
                tarea2.Wait();
                StructurePostLong stru = JsonConvert.DeserializeObject<StructurePostLong>(tarea2.Result);
                if (stru!= null && stru.Status != "OK")
                {
                    _logger.LogWarning(tarea2.Result);
                    return Json(tarea2.Result);
                }
                else
                {
                    string resultado = tarea2.Result;
                    StructurePostLong structure = JsonConvert.DeserializeObject<StructurePostLong>(resultado);
                    long nrorecibo = structure.Data;

                    string[] separcion = billupdate.detailMeses.Split(',');
                    string Resultado = string.Empty;
                    float montoGeneral = billupdate.monto;
                    StructureOutputServices output = JsonConvert.DeserializeObject<StructureOutputServices>(datajson);
                    var listaServices = output.Data;
                    var servicioactual = listaServices.FirstOrDefault(v => v.id_servicio == billupdate.id_servicio);
                    string pendientePagos = servicioactual.pendienteJson;
                    List<string> ppagos = JsonConvert.DeserializeObject<List<string>>(pendientePagos);

                    float montopagado = 0;
                    string meses = string.Empty;
                    foreach (var item in separcion)
                    {
                        if (montoGeneral < 0)
                        {
                            continue;
                        }
                        int mesactual = int.Parse(item);
                        if (ppagos!= null && ppagos.Count>0)
                        {
                            foreach (var mpagado in ppagos)
                            {
                                var separacion = mpagado.Split('-');
                                float montoPagarMes = int.Parse(separacion[0]);
                                var mesP = int.Parse(separacion[1]);
                                var anioP = int.Parse(separacion[3]);
                                if (mesactual == mesP && anioP == int.Parse(billupdate.nameYear))
                                {
                                    float dif = montoGeneral - montoPagarMes;
                                    if (dif < 0)
                                    {
                                        billupdate.monto = montoGeneral;
                                        dif = 0;
                                    }
                                    else
                                    {
                                        billupdate.monto = montoPagarMes;
                                    }
                                    montoGeneral = dif;
                                    billupdate.servicio = separacion[4];
                                }
                            }

                        }
                        else
                        {
                            billupdate.monto = servicioactual.precio;
                            float dif = montoGeneral - servicioactual.precio;
                            if (dif < 0)
                            {
                                billupdate.monto = servicioactual.precio - montoGeneral;
                                dif = 0;
                            }
                            montoGeneral = dif;
                        }

                       

                        billupdate.mes = mesactual;
                        var cultura = new CultureInfo("es-ES");
                        string nombreMes = cultura.DateTimeFormat.GetMonthName(billupdate.mes);
                        billupdate.nameMonth = nombreMes;
                        billupdate.nroRecibo = nrorecibo; 
                        string json = JsonConvert.SerializeObject(billupdate);
                        HttpContent queryString = new StringContent(json, Encoding.UTF8, "application/json");
                        url = _config["Api_url"] + "/api/pagos/insertBilling";
                        client = new HttpClient();
                        client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
                        tarea1 = client.PostAsync(url, queryString);
                        tarea1.Wait();
                        montopagado = montopagado  + billupdate.monto;
                        tarea2 = tarea1.Result.Content.ReadAsStringAsync();
                        tarea2.Wait();
                        client.Dispose();
                        if (tarea2.Result.Contains("400"))
                        {
                            _logger.LogWarning(tarea2.Result);
                        }
                        Resultado = tarea2.Result;
                    }

                    inputNotificacion input = new inputNotificacion()
                    {
                        fecha = DateTime.Now, 
                        id_cliente = servicioactual.id_client,
                        titulo ="Pago realizado",
                        mensaje ="Se ha registrado un pago de S/ "+
                        montopagado + " para el servicio "+ 
                        servicioactual.servicio,
                        type = "Success" 

                    };
                    string json2 = JsonConvert.SerializeObject(input);
                    HttpContent queryString2 = new StringContent(json2, Encoding.UTF8, "application/json");
                    url = _config["Api_url"] + "/api/notificacion/create";
                    client = new HttpClient();
                    client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
                    tarea1 = client.PostAsync(url, queryString2);
                    tarea1.Wait();


                    return Json(Resultado);
                }
                    
            }
            catch (Exception ex)
            {
                return Json("Reintentar...");
            }


        }
        [HttpPost]
        public JsonResult clients_form(ClientInput formData)
        {

            try
            {
                if (formData.Correo==null)
                {
                    formData.Correo = "";
                }
                if (formData.Telefono==null)
                {
                    formData.Telefono = "";

                }
                if (formData.Informacion_adicional==null)
                {
                    formData.Informacion_adicional = "";
                }
                string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
                string json = JsonConvert.SerializeObject(formData);
                HttpContent queryString = new StringContent(json, Encoding.UTF8, "application/json");
                string url = _config["Api_url"] + "/api/client/create";
                HttpClient client = new HttpClient();
                client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
                var tarea1 = client.PostAsync(url, queryString);
                tarea1.Wait();

                var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
                tarea2.Wait();

                client.Dispose();
                if (tarea2.Result.Contains("400"))
                {
                    _logger.LogWarning(tarea2.Result);
                }

                return Json(tarea2.Result);
            }
            catch (Exception ex)
            {
                return Json("Reintentar...");
            }
            
           
        }

        [HttpPost]
        public JsonResult Servicio_form(ServiceInput formData)
        {

            try
            {
                if (formData.referencia_servicio==null)
                {
                    formData.referencia_servicio = "";
                }
                if (formData.informacion_adicional ==null)
                {
                    formData.informacion_adicional = "";
                }
                if (formData.suministro == null)
                {
                    formData.suministro = "";
                }
                string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
                string json = JsonConvert.SerializeObject(formData);
                HttpContent queryString = new StringContent(json, Encoding.UTF8, "application/json");
                string url = _config["Api_url"] + "/api/servicio/create";
                HttpClient client = new HttpClient();
                client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
                var tarea1 = client.PostAsync(url, queryString);
                tarea1.Wait();

                var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
                tarea2.Wait();

                client.Dispose();

                if (tarea2.Result.Contains("400"))
                {
                    _logger.LogWarning(tarea2.Result);
                }
                return Json(tarea2.Result);
            }
            catch (Exception ex)
            {
                return Json("Reintentar...");
            }


        }

        [HttpPost]
        public  JsonResult Logout()
        {
            HttpContext.Session.Clear();
            return Json("Test");
        }

        [HttpPost]
        public JsonResult UpdateClient(ClientUpdate formData)
        {
            try
            {
                if (formData.Correo ==null )
                {
                    formData.Correo = "";
                }
                if (formData.Informacion_adicional == null)
                {
                    formData.Informacion_adicional = "";
                }
                if (formData.Telefono == null)
                {
                    formData.Telefono = ""; 
                }
                string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
                string json = JsonConvert.SerializeObject(formData);
                HttpContent queryString = new StringContent(json, Encoding.UTF8, "application/json");
                string url = _config["Api_url"] + "/api/client/updateClient";
                HttpClient client = new HttpClient();
                client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
                var tarea1 = client.PostAsync(url, queryString);
                tarea1.Wait();

                var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
                tarea2.Wait();

                client.Dispose();
                if (tarea2.Result.Contains("400"))
                {
                    _logger.LogWarning(tarea2.Result);
                }

                return Json(tarea2.Result);
            }
            catch (Exception ex)
            {
                return Json("Reintentar...");
            }
        }

        [HttpPost]
        public JsonResult UpdateUsuario(UserUpdate formData)
        {
            try
            {
                string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
                string json = JsonConvert.SerializeObject(formData);
                HttpContent queryString = new StringContent(json, Encoding.UTF8, "application/json");
                string url = _config["Api_url"] + "/api/user/updateUser";
                HttpClient client = new HttpClient();
                client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
                var tarea1 = client.PostAsync(url, queryString);
                tarea1.Wait();

                var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
                tarea2.Wait();

                client.Dispose();

                if (tarea2.Result.Contains("400"))
                {
                    _logger.LogWarning(tarea2.Result);
                }
                return Json(tarea2.Result);
            }
            catch (Exception ex)
            {
                return Json("Reintentar...");
            }

        }
        [HttpPost]
       
        public JsonResult UpdateService(ServiceUpdate formData)
        {
            try
            {
                if (formData.referencia==null)
                {
                    formData.referencia = "";
                }
                if (formData.informacion_adicional == null)
                {
                    formData.informacion_adicional = "";
                }
                if (formData.suministro ==null )
                {
                    formData.suministro = "";
                }
                string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
                string json = JsonConvert.SerializeObject(formData);
                HttpContent queryString = new StringContent(json, Encoding.UTF8, "application/json");
                string url = _config["Api_url"] + "/api/servicio/updateService";
                HttpClient client = new HttpClient();
                client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
                var tarea1 = client.PostAsync(url, queryString);
                tarea1.Wait();

                var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
                tarea2.Wait();

                client.Dispose();
                if (tarea2.Result.Contains("400"))
                {
                    _logger.LogWarning(tarea2.Result);
                }

                return Json(tarea2.Result);
            }
            catch (Exception ex)
            {
                return Json("Reintentar...");
            }

        }



        [HttpPost]
        public JsonResult EliminarUsuario(int id)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/user/deleteUser?Pk_user="+ id;
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.DeleteAsync(url);            
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        [HttpPost]
        public JsonResult EliminarCliente (int id)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/client/deleteClient?id_client=" + id;
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.DeleteAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        [HttpPost]
        public JsonResult EliminarServicio(int id_servicio)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/servicio/deleteService?id_service=" + id_servicio;
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.DeleteAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }
        [HttpPost]
        public JsonResult EliminarPago(int id_facturacion)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/pagos/delete?id_facturacion=" + id_facturacion;
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.DeleteAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        [HttpPost]
        public JsonResult GetRegistrarUsuario(UserInput formData)
        {
            try
            {

                byte[] decodedBytes = Convert.FromBase64String(formData.Clave);
                string passwordDec = Encoding.UTF8.GetString(decodedBytes);
                string encryptar = AE.Encrypt(passwordDec);
                formData.Clave = encryptar;
                string json = JsonConvert.SerializeObject(formData);
                HttpContent queryString = new StringContent(json, Encoding.UTF8, "application/json");
                string url = _config["Api_url"] + "/api/user/create";
                HttpClient client = new HttpClient();
                var tarea1 = client.PostAsync(url, queryString);
                tarea1.Wait();

                var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
                tarea2.Wait();
                if (tarea2.Result.Contains("400"))
                {
                    _logger.LogWarning(tarea2.Result);
                }
                client.Dispose();
                

                return Json(tarea2.Result);
            }
            catch (Exception ex)
            {
                return Json("Reintentar...");
            }

        }

        [HttpGet]
        public JsonResult GetUsers()
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/user/getUsers";
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        //GetYears
        [HttpGet]
        public JsonResult GetYears()
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/pagos/getYears";
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }


        [HttpGet]
        public JsonResult GetRegion()
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/servicio/getRegions";
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }
        [HttpGet]
        public JsonResult GetPagosById_service (int id_service)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/pagos/getFacturacion?id_servicio=" + id_service;
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        [HttpGet]
        public JsonResult GetProvincia(int id_region)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/servicio/getProvinces?id_region="+id_region;
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        [HttpGet]
        public JsonResult GetDistritos(int id_provincia)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/servicio/getDistricts?id_province=" + id_provincia;
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        [HttpGet]
        public JsonResult GetComunidades(int id_distrito)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/servicio/getCommunities?id_districts=" + id_distrito;
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        [HttpGet]
        public JsonResult GetClients(int pagina, int resultados, string dni )
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = string.Empty;
            if (string.IsNullOrEmpty(dni))
            {
                dni = "null";
                
            }
            
            url = _config["Api_url"] + "/api/client/getClients?"  + "pagina=" + pagina + "&registros=" + resultados + "&dni=" + dni;
            
           
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        [HttpGet]
        public JsonResult getClientsHistory(int id_client)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = string.Empty;
             

            url = _config["Api_url"] + "/api/client/getClientsHistory?" + "Fk_Client=" + id_client;


            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }


        [HttpGet]
        public JsonResult GetSearchB1(int id_distrito, int id_comunidad, string servicio, string estado, int pagoB, int anio)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = string.Empty;
           
            url = _config["Api_url"] + "/api/busquedaB1/getSearch?id_distrito="+id_distrito+"&id_comunidad=" + id_comunidad+"&servicio="+servicio+"&estado="+estado + "&pagosB1="+pagoB+"&Anio="+anio;


            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        [HttpGet]
        public JsonResult Login(string email, string password)
        {
            try
            {
                byte[] decodedBytes = Convert.FromBase64String(password);
                string passwordDec = Encoding.UTF8.GetString(decodedBytes);
                string encryptar = AE.Encrypt(passwordDec);
                UserLogin j = new UserLogin()
                {
                    Correo = email,
                    Clave = encryptar
                };
                string json = JsonConvert.SerializeObject(j);
                HttpContent queryString = new StringContent(json, Encoding.UTF8, "application/json");
                string url = _config["Api_url"] + "/api/user/login";
                HttpClient client = new HttpClient();
                var tarea1 = client.PostAsync(url, queryString);
                tarea1.Wait();

                var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
                tarea2.Wait();

                client.Dispose();
                try
                {
                    
                    
                    StructureOutputUserLogin? user = JsonConvert.DeserializeObject<StructureOutputUserLogin>(tarea2.Result);
                    if (user!=null && user.Data!=null)
                    {
                        if (user.Data.Habilitado)
                        {
                            HttpContext.Session.SetInt32("Pk_user", user.Data.Pk_user);
                            HttpContext.Session.SetString("Nombre", user.Data.Nombre);
                            HttpContext.Session.SetString("Apellidos", user.Data.Apellidos);
                            HttpContext.Session.SetString("data", tarea2.Result);
                            HttpContext.Session.SetString("IsAdministrador", user.Data.Administrador.ToString());
                            HttpContext.Session.SetString("TokenBearer", user.TokenBearer);

                        }
                    }
                }
                catch (Exception ex)
                {

                }
                if (tarea2.Result.Contains("400"))
                {
                    _logger.LogWarning(tarea2.Result);
                }
                return Json(tarea2.Result);
            }
            catch (Exception ex)
            {
                return Json("Reintentar...");
            }
           
        }

        [HttpGet]
        public JsonResult GetServices(int id_client)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/servicio/getServices?id_client=" + id_client;
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        [HttpGet]
        public JsonResult GetServicesHistorial(int id_servicio)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/servicio/getHistory?id_service=" + id_servicio;
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
        public IActionResult Error()
        {
            return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
        }


        #region Reportes
        [HttpGet]
        public JsonResult getGlobal()
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/reportes/getGlobal";
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        [HttpGet]
        public JsonResult getServicesReport()
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/reportes/getServices";
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        [HttpGet]
        public JsonResult getStatusReport()
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/reportes/getStatus";
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }
        [HttpGet]
        public JsonResult getReportService_status()
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/reportes/getServicesAndStatus";
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }
        static DateTime GetFirstDayOfWeek(DateTime date)
        {
            int dayOfWeek = (int)date.DayOfWeek;
            int daysToSubtract = dayOfWeek - 1;
            return date.AddDays(-daysToSubtract);
        }

        public long ToUnixTimeMilliseconds(DateTime dateTime)
        {
            DateTimeOffset offset = new DateTimeOffset(dateTime.ToUniversalTime());
            return offset.ToUnixTimeMilliseconds();
        }
        [HttpGet]
        public JsonResult getReporteCobros(DateTime fecha , int tipo, int id_user)
        {
            DateTime fin = fecha;
            long unixInDate = 0;
            long unixOutDate = 0;   
            if (tipo == 2)
            {
                fecha = GetFirstDayOfWeek(fecha);
                fin = fecha.AddDays(6);
            }
            else if (tipo == 3)
            {
                fecha = new DateTime(fecha.Year, fecha.Month, 1);
                int diaMaximo1 = DateTime.DaysInMonth(fecha.Year, fecha.Month);
                fin = new DateTime(fecha.Year, fecha.Month, diaMaximo1);

            }
            unixInDate = ToUnixTimeMilliseconds(fecha.Date);
            unixOutDate = ToUnixTimeMilliseconds(fin.Date);   
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/reportes/getCobrosByDates?unixInDate="+unixInDate+"&unixOutDate="+unixOutDate+"&fk_user="+id_user;
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }


        #endregion

        #region Instalacion
        [HttpPost]
        public JsonResult NewInstall_form(InstallInput formData)
        {

            try
            {
                 
                string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
                string json = JsonConvert.SerializeObject(formData);
                HttpContent queryString = new StringContent(json, Encoding.UTF8, "application/json");
                string url = _config["Api_url"] + "/api/install/create";
                HttpClient client = new HttpClient();
                client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
                var tarea1 = client.PostAsync(url, queryString);
                tarea1.Wait();

                var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
                tarea2.Wait();

                client.Dispose();

                if (tarea2.Result.Contains("400"))
                {
                    _logger.LogWarning(tarea2.Result);
                }
                return Json(tarea2.Result);
            }
            catch (Exception ex)
            {
                return Json("Reintentar...");
            }


        }
        [HttpGet]
        public JsonResult GetInstalls(int pagina, int resultados, string telClient)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = string.Empty;
            if (string.IsNullOrEmpty(telClient))
            {
                telClient = "null";

            }

            url = _config["Api_url"] + "/api/install/getInstalls?" + "pagina=" + pagina + "&registros=" + resultados + "&telOrNameclient=" + telClient;


            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        [HttpPost]
        public JsonResult EliminarInstalacion(int id)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/install/deleteInstall?id_instalacion=" + id;
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.DeleteAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }
        [HttpPost]
        public JsonResult UpdateInstall_form(InstallUpdate formData)
        {
            try
            {
                if (formData.materials == null)
                {
                    formData.materials = "";
                }
                if (formData.comments == null)
                {
                    formData.comments = "";
                }
                 
                string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
                string json = JsonConvert.SerializeObject(formData);
                HttpContent queryString = new StringContent(json, Encoding.UTF8, "application/json");
                string url = _config["Api_url"] + "/api/install/updateInstall";
                HttpClient client = new HttpClient();
                client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
                var tarea1 = client.PostAsync(url, queryString);
                tarea1.Wait();

                var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
                tarea2.Wait();

                client.Dispose();

                if (tarea2.Result.Contains("400"))
                {
                    _logger.LogWarning(tarea2.Result);
                }
                return Json(tarea2.Result);
            }
            catch (Exception ex)
            {
                return Json("Reintentar...");
            }

        }

        [HttpGet]
        public JsonResult GetHistoryInstalls(int id_instalacion)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/install/getInstallsHistory?id_instalacion=" + id_instalacion;
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        //
        #endregion

        #region Trabajos 
        [HttpGet]
        public JsonResult GetTrabajosPendientes(int pk_user)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/install/getInstallsByUser?fk_user=" + pk_user + "&estado=Pendiente&cantidad=100";
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        [HttpGet]
        public JsonResult GetTrabajosEnProceso(int pk_user)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/install/getInstallsByUser?fk_user=" + pk_user + "&estado=En proceso&cantidad=100";
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        [HttpGet]
        public JsonResult GetTrabajosFinalizados(int pk_user)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/install/getInstallsByUser?fk_user=" + pk_user + "&estado=Finalizado&cantidad=5";
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }


        [HttpGet]
        public JsonResult GetSolicitudPendientes(int pk_user)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/atencion/getSolicitudByUser?fk_user=" + pk_user + "&estado=Pendiente&cantidad=100";
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }
        [HttpGet]
        public JsonResult GetSolicitudEnProceso(int pk_user)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/atencion/getSolicitudByUser?fk_user=" + pk_user + "&estado=En proceso&cantidad=100";
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        [HttpGet]
        public JsonResult GetSolicitudFinalizados(int pk_user)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/atencion/getSolicitudByUser?fk_user=" + pk_user + "&estado=Finalizado&cantidad=5";
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }



        [HttpGet]
        public JsonResult UpdateTrabajoPendToEnProgreso(int id_instalacion)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            InstallUpdateStatus formData = new InstallUpdateStatus() { 
            id_instalacion = id_instalacion, 
            statusInstalacion = "En proceso"
            };
            string json = JsonConvert.SerializeObject(formData);
            HttpContent queryString = new StringContent(json, Encoding.UTF8, "application/json");
            string url = _config["Api_url"] + "/api/install/updateInstallStatus";
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.PostAsync(url, queryString);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();

            client.Dispose();

            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        [HttpGet]
        public JsonResult UpdateTrabajoPendToEnProgresoAtencion (int id_SolicitudAtencion)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            SolicitudUpdateStatus  formData = new SolicitudUpdateStatus()
            {
                id_SolicitudAtencion = id_SolicitudAtencion,
                statusAtencion = "En proceso"
            };
            string json = JsonConvert.SerializeObject(formData);
            HttpContent queryString = new StringContent(json, Encoding.UTF8, "application/json");
            string url = _config["Api_url"] + "/api/atencion/updateAtencionStatus";
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.PostAsync(url, queryString);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();

            client.Dispose();

            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }


        #endregion

        #region solicitud de atencion
        [HttpPost]
        public JsonResult PostSolictudAtencion_form(SolicitudInput formData)
        {
            try
            {
                if (formData.materials == null)
                {
                    formData.materials = "";
                }
                if (formData.comments == null)
                {
                    formData.comments = "";
                }

                string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
                string json = JsonConvert.SerializeObject(formData);
                HttpContent queryString = new StringContent(json, Encoding.UTF8, "application/json");
                string url = _config["Api_url"] + "/api/atencion/createAtencion";
                HttpClient client = new HttpClient();
                client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
                var tarea1 = client.PostAsync(url, queryString);
                tarea1.Wait();

                var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
                tarea2.Wait();

                client.Dispose();

                if (tarea2.Result.Contains("400"))
                {
                    _logger.LogWarning(tarea2.Result);
                }
                return Json(tarea2.Result);
            }
            catch (Exception ex)
            {
                return Json("Reintentar...");
            }

        }

        [HttpGet]
        public JsonResult GetSolicitudesAtencionByService(int id_servicio)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/atencion/getAtencionByService?id_servicio=" + id_servicio  ;
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        [HttpPost]
        public JsonResult UpdateSolicitudAtencion_form(SolicitudUpdate formData)
        {
            try
            {
                if (formData.materials == null)
                {
                    formData.materials = "";
                }
                if (formData.comments == null)
                {
                    formData.comments = "";
                }

                string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
                string json = JsonConvert.SerializeObject(formData);
                HttpContent queryString = new StringContent(json, Encoding.UTF8, "application/json");
                string url = _config["Api_url"] + "/api/atencion/updateAtencion";
                HttpClient client = new HttpClient();
                client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
                var tarea1 = client.PostAsync(url, queryString);
                tarea1.Wait();

                var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
                tarea2.Wait();

                client.Dispose();

                if (tarea2.Result.Contains("400"))
                {
                    _logger.LogWarning(tarea2.Result);
                }
                return Json(tarea2.Result);
            }
            catch (Exception ex)
            {
                return Json("Reintentar...");
            }

        }

        [HttpPost]
        public JsonResult EliminarSolicitudAtencion(int id)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/atencion/deleteAtencion?id_SolicitudAtencion=" + id;
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.DeleteAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        [HttpGet]
        public JsonResult GetHistorialSolicitudAtencion(int id_SolicitudAtencion)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/atencion/getAtencionHistory?id_SolicitudAtencion=" + id_SolicitudAtencion;
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        [HttpGet]
        public JsonResult GetSolicitudAtencions(int pagina, int resultados, string telClient)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = string.Empty;
            if (string.IsNullOrEmpty(telClient))
            {
                telClient = "null";

            }

            url = _config["Api_url"] + "/api/atencion/getSolicitudAtencions?" + "pagina=" + pagina + "&registros=" + resultados + "&dniOrNameclientStatus=" + telClient;


            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

         
        [HttpPost]
        public JsonResult UpdateSolicitudAtencionDetalles_form(SolicitudUpdateStatusDetails formData)
        {
            try
            {
                if (formData.materials == null)
                {
                    formData.materials = "";
                }
                if (formData.comments == null)
                {
                    formData.comments = "";
                }

                string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
                string json = JsonConvert.SerializeObject(formData);
                HttpContent queryString = new StringContent(json, Encoding.UTF8, "application/json");
                string url = _config["Api_url"] + "/api/atencion/updateAtencionStatusDetails";
                HttpClient client = new HttpClient();
                client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
                var tarea1 = client.PostAsync(url, queryString);
                tarea1.Wait();

                var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
                tarea2.Wait();
                client.Dispose();

                if (tarea2.Result.Contains("400"))
                {
                    _logger.LogWarning(tarea2.Result);
                }
                return Json(tarea2.Result);
            }
            catch (Exception ex)
            {
                return Json("Reintentar...");
            }

        }


        #endregion


        #region gestion
        [HttpPost]
        public JsonResult InsertNewRegion(Region formData)
        {
            try
            {
                

                string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
                string json = JsonConvert.SerializeObject(formData);
                HttpContent queryString = new StringContent(json, Encoding.UTF8, "application/json");
                string url = _config["Api_url"] + "/api/gestion/createRegion";
                HttpClient client = new HttpClient();
                client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
                var tarea1 = client.PostAsync(url, queryString);
                tarea1.Wait();

                var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
                tarea2.Wait();
                client.Dispose();

                if (tarea2.Result.Contains("400"))
                {
                    _logger.LogWarning(tarea2.Result);
                }
                return Json(tarea2.Result);
            }
            catch (Exception ex)
            {
                return Json("Reintentar...");
            }

        }

        [HttpPost]
        public JsonResult EliminarRegion(int id_region)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/gestion/deleteRegion?id_region=" + id_region;
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.DeleteAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }
        //UpdateRegion
        [HttpPost]
        public JsonResult UpdateRegion(Region formData)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string json = JsonConvert.SerializeObject(formData);
            HttpContent queryString = new StringContent(json, Encoding.UTF8, "application/json");
            string url = _config["Api_url"] + "/api/gestion/UpdateRegion";
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.PostAsync(url, queryString);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        [HttpPost]
        public JsonResult InsertNewProvincia(Provinces formData)
        {
            try
            {

                string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
                string json = JsonConvert.SerializeObject(formData);
                HttpContent queryString = new StringContent(json, Encoding.UTF8, "application/json");
                string url = _config["Api_url"] + "/api/gestion/createProvince";
                HttpClient client = new HttpClient();
                client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
                var tarea1 = client.PostAsync(url, queryString);
                tarea1.Wait();

                var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
                tarea2.Wait();
                client.Dispose();

                if (tarea2.Result.Contains("400"))
                {
                    _logger.LogWarning(tarea2.Result);
                }
                return Json(tarea2.Result);
            }
            catch (Exception ex)
            {
                return Json("Reintentar...");
            }

        }

        [HttpPost]
        public JsonResult EliminarProvincia(int id_provincia)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/gestion/deleteProvince?id_provincia=" + id_provincia;
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.DeleteAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }
         
        [HttpPost]
        public JsonResult UpdateProvincia(Provinces formData)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string json = JsonConvert.SerializeObject(formData);
            HttpContent queryString = new StringContent(json, Encoding.UTF8, "application/json");
            string url = _config["Api_url"] + "/api/gestion/updateProvince";
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.PostAsync(url, queryString);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        [HttpPost]
        public JsonResult InsertNewDistrito(Districts formData)
        {
            try
            {

                string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
                string json = JsonConvert.SerializeObject(formData);
                HttpContent queryString = new StringContent(json, Encoding.UTF8, "application/json");
                string url = _config["Api_url"] + "/api/gestion/createDistrict";
                HttpClient client = new HttpClient();
                client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
                var tarea1 = client.PostAsync(url, queryString);
                tarea1.Wait();

                var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
                tarea2.Wait();
                client.Dispose();

                if (tarea2.Result.Contains("400"))
                {
                    _logger.LogWarning(tarea2.Result);
                }
                return Json(tarea2.Result);
            }
            catch (Exception ex)
            {
                return Json("Reintentar...");
            }

        }

        [HttpPost]
        public JsonResult EliminarDistrito(int id_distrito)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/gestion/deleteDistrict?id_district=" + id_distrito;
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.DeleteAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        [HttpPost]
        public JsonResult UpdateDistrito(Districts formData)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string json = JsonConvert.SerializeObject(formData);
            HttpContent queryString = new StringContent(json, Encoding.UTF8, "application/json");
            string url = _config["Api_url"] + "/api/gestion/updateDistrict";
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.PostAsync(url, queryString);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }


        [HttpPost]
        public JsonResult InsertNewComunidad(Comunities formData)
        {
            try
            {

                string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
                string json = JsonConvert.SerializeObject(formData);
                HttpContent queryString = new StringContent(json, Encoding.UTF8, "application/json");
                string url = _config["Api_url"] + "/api/gestion/createComunidad";
                HttpClient client = new HttpClient();
                client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
                var tarea1 = client.PostAsync(url, queryString);
                tarea1.Wait();

                var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
                tarea2.Wait();
                client.Dispose();

                if (tarea2.Result.Contains("400"))
                {
                    _logger.LogWarning(tarea2.Result);
                }
                return Json(tarea2.Result);
            }
            catch (Exception ex)
            {
                return Json("Reintentar...");
            }

        }

        [HttpPost]
        public JsonResult EliminarComunidad(int id_comunidad)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/gestion/deleteComunidad?id_comunidad=" + id_comunidad;
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.DeleteAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        [HttpPost]
        public JsonResult UpdateComunidad(Comunities formData)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string json = JsonConvert.SerializeObject(formData);
            HttpContent queryString = new StringContent(json, Encoding.UTF8, "application/json");
            string url = _config["Api_url"] + "/api/gestion/updateComunidad";
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.PostAsync(url, queryString);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        #endregion


        #region Año
        [HttpPost]
        public JsonResult InsertNewAnio(Years formData)
        {
            try
            {

                string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
                string json = JsonConvert.SerializeObject(formData);
                HttpContent queryString = new StringContent(json, Encoding.UTF8, "application/json");
                string url = _config["Api_url"] + "/api/gestion/createYear";
                HttpClient client = new HttpClient();
                client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
                var tarea1 = client.PostAsync(url, queryString);
                tarea1.Wait();

                var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
                tarea2.Wait();
                client.Dispose();

                if (tarea2.Result.Contains("400"))
                {
                    _logger.LogWarning(tarea2.Result);
                }
                return Json(tarea2.Result);
            }
            catch (Exception ex)
            {
                return Json("Reintentar...");
            }

        }

        [HttpPost]
        public JsonResult UpdateAnio(Years formData)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string json = JsonConvert.SerializeObject(formData);
            HttpContent queryString = new StringContent(json, Encoding.UTF8, "application/json");
            string url = _config["Api_url"] + "/api/gestion/updateYear";
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.PostAsync(url, queryString);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        [HttpPost]
        public JsonResult EliminarAnio(int pk_Anio)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/gestion/deleteYear?pk_Anio=" + pk_Anio;
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.DeleteAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }
        
          [HttpGet]
        public JsonResult GetYearsTables()
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/gestion/getYears";
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }


        #endregion


        #region deducciones
        [HttpPost]
        public JsonResult InsertDeduccion(deduccionInput formData)
        {
            try
            {

                string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
                string json = JsonConvert.SerializeObject(formData);
                HttpContent queryString = new StringContent(json, Encoding.UTF8, "application/json");
                string url = _config["Api_url"] + "/api/deduccion/create";
                HttpClient client = new HttpClient();
                client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
                var tarea1 = client.PostAsync(url, queryString);
                tarea1.Wait();

                var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
                tarea2.Wait();
                client.Dispose();

                if (tarea2.Result.Contains("400"))
                {
                    _logger.LogWarning(tarea2.Result);
                }
                return Json(tarea2.Result);
            }
            catch (Exception ex)
            {
                return Json("Reintentar...");
            }

        }

        [HttpPost]
        public JsonResult EliminarDeduccion(int id_deduccion)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/deduccion/deleteDeduccion?id_deduccion=" + id_deduccion;
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.DeleteAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }

        [HttpGet]
        public JsonResult GetDeducciones(int id_servicio )
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/deduccion/getDeducciones?id_servicio="+id_servicio;
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }


        #endregion

        #region PagosPendientes
        //GetPagosPendientes

        [HttpGet]
        public JsonResult GetPagosPendientes()
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/pagos/getPagosPendientes?cantidad=100"; 
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.GetAsync(url);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }
        [HttpPost]
        public JsonResult updateAprobacion(bool estado, long nrorecibo)
        {
            string? TokenBearer = HttpContext.Session.GetString("TokenBearer");
            string url = _config["Api_url"] + "/api/pagos/updateAprobacion";
            UpdatePagosAct formData = new UpdatePagosAct()
            {
                nroRecibo = nrorecibo,
                isApproved = estado,
                Fk_userApproved = HttpContext.Session.GetInt32("Pk_user").Value
            };
            string json = JsonConvert.SerializeObject(formData);
            HttpContent queryString = new StringContent(json, Encoding.UTF8, "application/json");
            HttpClient client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", "Bearer " + TokenBearer);
            var tarea1 = client.PostAsync(url, queryString);
            tarea1.Wait();

            var tarea2 = tarea1.Result.Content.ReadAsStringAsync();
            tarea2.Wait();
            if (tarea2.Result.Contains("400"))
            {
                _logger.LogWarning(tarea2.Result);
            }
            return Json(tarea2.Result);
        }
        #endregion
    }
}