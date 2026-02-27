function cargarServicios(id_client) {
    document.getElementById("idclienteService").value = id_client;
    var miTabla = document.getElementById("tablaservicios_body");
    miTabla.replaceChildren();
    $.getJSON("/Home/GetServices", { id_client: id_client },
        function (data) {
            var parsedJson = JSON.parse(data);

            viewBag["datajsonServicios"] = data;
            if (parsedJson.status == "400" && parsedJson.statusCode != "S5") {
                swal({
                    title: "Servicios",
                    text: "No se pudo obtener servicios del cliente, reintente en unos minutos.  Si persiste comuniquese con el administrador",
                    type: "error",
                    confirmButtonText: "OK"
                });

            }
            if (data.includes("not authorized")) {
                swal("No autorizado", "El usuario debe cerrar la sesión e ingresar. Recuerde que solo tiene 10 minutos antes de que se bloquee otra vez", "error");
            }
            if (parsedJson.status == "OK") {


                var t = parsedJson.data;
                t.forEach(item => {
                    var fila = miTabla.insertRow();
                    var celda1 = fila.insertCell();
                    var celda2 = fila.insertCell();
                    var celda3 = fila.insertCell();
                    var celda4 = fila.insertCell();
                    var celda5 = fila.insertCell();
                    var celda6 = fila.insertCell();
                    var celda7 = fila.insertCell();
                    var celda8 = fila.insertCell();
                    var celda9 = fila.insertCell();
                    var celda10 = fila.insertCell();
                    var celda11 = fila.insertCell();
                    var celda12 = fila.insertCell();

                    var celda14 = fila.insertCell();
                    var celda15 = fila.insertCell();
                    var celda13 = fila.insertCell();

                    celda1.textContent = item.servicio;
                    var newvalue = item.estado + " desde " + item.fechaEstado;
                    celda2.textContent = newvalue;
                    if (item.estado == "Activo") {
                        celda2.className = "text-success";
                    }
                    else if (item.estado == "Suspendido") {
                        celda2.className = "text-warning";
                    }
                    else {
                        celda2.className = "text-danger";
                    }
                    celda3.textContent = item.fechainstalacion;
                    celda4.textContent = item.precio;
                    celda5.textContent = item.ubicacion;
                    celda6.textContent = item.direccion;
                    celda7.textContent = item.referencia;
                    celda8.textContent = item.latitud;
                    celda9.textContent = item.longitud;
                    celda10.textContent = item.informacion_adicional;
                    celda11.textContent = item.fechaEstado;
                    celda12.textContent = item.suministro;
                    celda14.textContent = item.pagado;
                    celda14.className = "text-success";
                    celda15.textContent = item.pendiente;
                    celda15.className = "text-danger";
                    var botonModificar = document.createElement("button");

                    // botonModificar.textContent = "Modificar";
                    botonModificar.title = "Modificar";
                    botonModificar.onclick = function () { modificarServicio(item) };
                    botonModificar.className = "fa-solid fa-pen-to-square button3 button1-edit";
                    celda13.appendChild(botonModificar);

                    var admin = esAdministrador;
                    if (admin == "True") {


                        var botonServicios = document.createElement("button");

                        botonServicios.title = "Eliminar";
                        botonServicios.onclick = function () { ServiciosEliminar(item) };
                        botonServicios.className = "fa-regular fa-trash-can button3 button1-delete";
                        celda13.appendChild(botonServicios);
                    }

                    var botonPagar = document.createElement("button");
                    botonPagar.title = "Pagar";
                    botonPagar.onclick = function () { ServicioPagar(item) };
                    botonPagar.className = "button1-pagos button3 fa-solid fa-hand-holding-dollar ";
                    celda13.appendChild(botonPagar);


                    if (item.latitud != 0) {

                        var botonMapa = document.createElement("button");
                        botonMapa.title = "Mapa";
                        botonMapa.onclick = function () { ServiciosMapa(item.latitud, item.longitud) };
                        botonMapa.className = " fa-solid fa-location-dot  button3";
                        celda13.appendChild(botonMapa);
                    }

                    var botonHistorial = document.createElement("button");
                    botonHistorial.title = "Histórico";
                    botonHistorial.onclick = function () { ServiciosHistorial(item) };
                    botonHistorial.className = "button3 fa-solid fa-list";

                    celda13.appendChild(botonHistorial);

                    var botonHistorico = document.createElement("button");
                    botonHistorico.title = "Historial de pagos";
                    botonHistorico.onclick = function () { ServicioHistoricoPago(item) };
                    botonHistorico.className = "button3 fa-solid fa-list fa-hand-holding-dollar";
                    celda13.appendChild(botonHistorico);
                    //if (item.pagado != "-") {

                        
                    //}
                    var botonRegistrarAtencion = document.createElement("button");
                    botonRegistrarAtencion.title = "Registrar nueva atención ";
                    botonRegistrarAtencion.onclick = function () { RegistrarAtencionServicio(item) };
                    botonRegistrarAtencion.className = "button1 button1-edit fa-solid fa-person-circle-plus";
                    celda13.appendChild(botonRegistrarAtencion);

                    var admin = esAdministrador;
                    if (admin == "True") {

                        var botonRegistrarDeduccion = document.createElement("button");
                        botonRegistrarDeduccion.title = "Registrar deducción de pagos ";
                        botonRegistrarDeduccion.onclick = function () { RegistrarServicioDeduccion(item) };
                        botonRegistrarDeduccion.className = "button1 fa-solid fa-cash-register";
                        celda13.appendChild(botonRegistrarDeduccion);
                         
                    }

                   




                });

            }
        }
    );

}
function CargarDeducciones() {
    document.getElementById("MontoDeduccion").value = 0;
    var id_servicio = document.getElementById("idservicioDeduccion").value;
    var miTabla = document.getElementById("tablaserviciosDeduciones_body");
    miTabla.replaceChildren();
    $.getJSON("/Home/GetDeducciones", { id_servicio: id_servicio },
        function (data) {
            var parsedJson = JSON.parse(data);

             
            if (parsedJson.status == "400" && parsedJson.statusCode != "S5") {
                swal({
                    title: "Deducciones",
                    text: "No se pudo obtener deducciones del servicio, reintente en unos minutos.  Si persiste comuniquese con el administrador",
                    type: "error",
                    confirmButtonText: "OK"
                });

            }
            if (data.includes("not authorized")) {
                swal("No autorizado", "El usuario debe cerrar la sesión e ingresar. Recuerde que solo tiene 10 minutos antes de que se bloquee otra vez", "error");
            }
            if (parsedJson.status == "OK") {


                var t = parsedJson.data;
                t.forEach(item => {
                    var fila = miTabla.insertRow();
                    var celda1 = fila.insertCell();
                    var celda2 = fila.insertCell();
                    var celda3 = fila.insertCell();
                    var celda4 = fila.insertCell();
                    var celda5 = fila.insertCell();
                    var celda6 = fila.insertCell();

                     

                    celda1.textContent = item.fecha;
                     
                    celda2.textContent = item.nameMonth;
                     
                    celda3.textContent = item.nameYear;
                    celda4.textContent = item.monto;
                    celda5.textContent = item.usuario; 

                    var botonServicios = document.createElement("button");

                    botonServicios.title = "Eliminar";
                    botonServicios.onclick = function () { EliminarDeduccion(item) };
                    botonServicios.className = "fa-regular fa-trash-can button3 button1-delete";
                    celda6.appendChild(botonServicios);






                });

            }
        }
    );
}
function RegistrarServicioDeduccion(item) {
    document.getElementById("MontoDeduccion").value = 0;
    document.getElementById("idservicioDeduccion").value = item.id_servicio;
    CargarAnioDeduciones();
    CargarDeducciones();
    abrirModal('modalDeducciones');
}

function ServiciosHistorial(item) {


    var id = item.id_servicio;
    var miTabla = document.getElementById("tablaserviciosHistorial_body");
    miTabla.replaceChildren();

    $.getJSON("/Home/GetServicesHistorial", { id_servicio: id },
        function (data) {
            var parsedJson = JSON.parse(data);
            if (parsedJson.status == "400") {
                swal({
                    title: "Servicios",
                    text: "No se pudo obtener el historico de los servicios , reintente en unos minutos.  Si persiste comuniquese con el administrador",
                    type: "error",
                    confirmButtonText: "OK"
                });

            }
            if (data.includes("not authorized")) {
                swal("No autorizado", "El usuario debe cerrar la sesión e ingresar. Recuerde que solo tiene 10 minutos antes de que se bloquee otra vez", "error");
            }
            if (parsedJson.status == "OK") {


                var t = parsedJson.data;
                t.forEach(item => {
                    var fila = miTabla.insertRow();
                    var celda1 = fila.insertCell();
                    var celda2 = fila.insertCell();
                    var celda3 = fila.insertCell();
                    var celda4 = fila.insertCell();
                    var celda5 = fila.insertCell();
                    var celda6 = fila.insertCell();
                    var celda7 = fila.insertCell();
                    var celda8 = fila.insertCell();
                    var celda9 = fila.insertCell();
                    var celda10 = fila.insertCell();
                    var celda11 = fila.insertCell();
                    var celda12 = fila.insertCell();

                    celda1.textContent = item.estado;
                    if (item.estado == "Activo") {
                        celda1.className = "text-success";
                    }
                    else if (item.estado == "Suspendido") {
                        celda1.className = "text-warning";
                    }
                    else {
                        celda1.className = "text-danger";
                    }
                    celda2.textContent = item.updateService;
                    celda3.textContent = item.precio;
                    celda4.textContent = item.direccion;
                    celda5.textContent = item.referencia;
                    celda6.textContent = item.latitud;
                    celda7.textContent = item.longitud;
                    celda8.textContent = item.servicio;
                    celda9.textContent = item.usuario;
                    celda10.textContent = item.informacion_adicional;
                    celda11.textContent = item.fechaEstado;
                    celda12.textContent = item.ubicacion;

                });




            }


        }
    );
    abrirModal('HistorialcollapseServicio');
}

function ServiciosEliminar(item) {
    var id = item.id_servicio;
    swal({
        title: "¿Estás seguro de eliminar el servicio?",
        text: "¡No podrás revertir esto!",
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#DD6B55",
        confirmButtonText: "¡Sí!",
        cancelButtonText: "¡No!",
        closeOnConfirm: false,
        closeOnCancel: false
    }, function (isConfirm) {
        if (isConfirm) {

            $.ajax(
                {
                    type: 'POST', url: '/Home/EliminarServicio?id_servicio=' + id,
                    success: function (data) {
                        var parsedJson = JSON.parse(data);
                        if (parsedJson.status == "400") {
                            swal("No eliminado", parsedJson.statusMessage, "error");
                        }
                        if (parsedJson.status == "OK") {

                            cargarServicios(item.id_client);
                            swal("¡Eliminado!", "El servicio ha sido eliminado.", "success");
                        }
                        if (data.includes("not authorized")) {
                            swal("No autorizado", "El usuario debe cerrar la sesión e ingresar. Recuerde que solo tiene 10 minutos antes de que se bloquee otra vez", "error");
                        }

                    }
                });

        } else {
            swal("Cancelado", "El servicio no ha sido eliminado.", "error");
        }
    });
}
function ServicioPagar(item) {
    document.getElementById("fecha_servicio_pago").value = item.fechainstalacion;
    const fechaInput = document.getElementById('fechaPago');
    // var pagovalor = $("#precio_servicio_pago").val();
    document.getElementById("precio_pago").value = item.precio;
    const pprecioPago = document.getElementById("precio_pago");
    pprecioPago.setAttribute("max", item.precio);
    var id = item.id_servicio;
    viewBag["id_servicio"] = id;
    const fechaActual = new Date();
    const anio = fechaActual.getFullYear();
    const mes = String(fechaActual.getMonth() + 1).padStart(2, '0'); // Meses de 0-11
    const dia = String(fechaActual.getDate()).padStart(2, '0');
    const fechaFormateada = `${anio}-${mes}-${dia}`;
    fechaInput.value = fechaFormateada;
    fechaInput.max = fechaFormateada;
    if (contadorAnio == 0) {
        CargarAnio();
        contadorAnio++;
    }
    for (let i = 1; i <= 12; i++) {
        var nue = "mes" + i;
        document.getElementById(nue).checked = false;
        var labelcheck = "labelmes" + i;
        document.getElementById(labelcheck).classList.remove('text-danger');

    }
    update();



    document.getElementById("detailPago").value = "Efectivo: ";
    document.getElementById("tipoPago").value = 1;
    abrirModal('collapsePagarFacturacion');

}

function modificarServicio(item) {
    document.getElementById("precio_servicio_up").value = 0;
    document.getElementById("estado_servicio_up").value = "";
    document.getElementById("referencia_servicio_up").value = "";
    document.getElementById("direccion_servicio_up").value = "";

    document.getElementById("Latitud_servicio_up").value = 0;
    document.getElementById("Longitud_servicio_up").value = 0;
    document.getElementById("fechaServicio_servicio_up").value = "";
    document.getElementById("informacion_adicional_servicio_up").value = "";



    var id = item.id_servicio;
    viewBag["id_servicio"] = id;
    viewBag["id_client"] = item.id_client;
    document.getElementById("precio_servicio_up").value = item.precio;
    document.getElementById("estado_servicio_up").value = item.estado;
    document.getElementById("referencia_servicio_up").value = item.referencia;
    document.getElementById("direccion_servicio_up").value = item.direccion;
    document.getElementById("Latitud_servicio_up").value = item.latitud;
    document.getElementById("Longitud_servicio_up").value = item.longitud;
    document.getElementById("servicioModif").value = item.servicio;
    document.getElementById("fechaServicio_servicio_up").value = item.fechaEstado2;
    document.getElementById("informacion_adicional_servicio_up").value = item.informacion_adicional;
    document.getElementById("Suministro_servicio_up").value = item.suministro;
    document.getElementById("departamentoMod").value = item.id_region;
    cargarProvinciaMod(item.id_region, item.id_provincia);

    cargarDistritoMod(item.id_provincia, item.id_distrito);

    cargarComunidadMod(item.id_distrito, item.id_comunidad);
    // document.getElementById("provinciaMod").value = item.id_provincia;
    //      document.getElementById("distritoMod").value = item.id_distrito;
    //       document.getElementById("comunidadMod").value = item.id_comunidad;

    abrirModal('modificarcollapseServicio');

}

function DeduccionesSent() {

    var anio = $("#anioDeduccion option:selected").text();
    var mes = $("#mesDeduccion").val();
    var mesname = $("#mesDeduccion option:selected").text();
    var monto = document.getElementById("MontoDeduccion").value;
    var Pk_user = fk_user;
    var id_servicio = document.getElementById("idservicioDeduccion").value;
    var formData = {
        'id_servicio': id_servicio,
        'mes': mes,
        'nameMonth': mesname,
        'nameYear': anio,
        'monto': monto,
        'Fk_user': Pk_user,
    };

    $.ajax(
        {
            type: 'POST', url: '/Home/InsertDeduccion', data: formData,
            success: function (data) {
                try {
                    var parsedJson = JSON.parse(data);
                    if (parsedJson.status == "400") {
                        var mensaje = "";
                        if (data.includes("One or more")) {
                            var positionI = data.indexOf("[");
                            var posi2 = data.lastIndexOf("]");
                            mensaje = data.substring(positionI + 2, posi2 - 1);

                        }
                        else {
                            mensaje = parsedJson.statusMessage;
                        }

                        swal({
                            title: "Nueva deducción",
                            text: mensaje,
                            type: "error",
                            confirmButtonText: "OK"
                        });
                    }
                    if (data.includes("not authorized")) {
                        swal("No autorizado", "El usuario debe cerrar la sesión e ingresar. Recuerde que solo tiene 10 minutos antes de que se bloquee otra vez", "error");
                    }
                    if (parsedJson.status == "OK") {
                        if (parsedJson.data > 0) {
                            swal({
                                title: "Nueva deducción",
                                text: "¡Se ha guardado correctamente!",
                                type: "success",
                                confirmButtonText: "OK"
                            },
                                function (isConfirm) {
                                    CargarDeducciones();
                                    cerrarModal('modalNuevaDeduccion');


                                });


                        }

                    }
                }
                catch (error) {
                    swal({
                        title: "Nueva deducción",
                        text: "Error en el servicio",
                        type: "error",
                        confirmButtonText: "OK"
                    });
                }
            }
        }
    );

}

function EliminarDeduccion(item) {
    var id = item.id_deduccion;
    swal({
        title: "¿Estás seguro de eliminar el servicio?",
        text: "¡No podrás revertir esto!",
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#DD6B55",
        confirmButtonText: "¡Sí!",
        cancelButtonText: "¡No!",
        closeOnConfirm: false,
        closeOnCancel: false
    }, function (isConfirm) {
        if (isConfirm) {

            $.ajax(
                {
                    type: 'POST', url: '/Home/EliminarDeduccion?id_deduccion=' + id,
                    success: function (data) {
                        var parsedJson = JSON.parse(data);
                        if (parsedJson.status == "400") {
                            swal("No eliminado", parsedJson.statusMessage, "error");
                        }
                        if (parsedJson.status == "OK") {

                            CargarDeducciones();
                            swal("¡Eliminado!", "Se ha sido eliminado.", "success");
                        }
                        if (data.includes("not authorized")) {
                            swal("No autorizado", "El usuario debe cerrar la sesión e ingresar. Recuerde que solo tiene 10 minutos antes de que se bloquee otra vez", "error");
                        }

                    }
                });

        } else {
            swal("Cancelado", "No ha sido eliminado.", "error");
        }
    });
}

function CargarAnioDeduciones() {

    //document.getElementById("anioDeduccion")
    var selectanio = document.getElementById("anioDeduccion");
    selectanio.innerHTML = "";
    //let optsanio = selectanio.options;
    //var tamanioanio = optsanio.length;
    //while (tamanioanio >= 1) {
    //    for (let i = 0; i < tamanioanio; i++) {
    //        selectanio.remove(i);

    //    }
    //    selectanio = document.getElementById("anio");
    //    optsanio = selectanio.options;
    //    tamanioanio = optsanio.length;
    //}
    $.getJSON("/Home/GetYears",
        function (data) {
            var parsedJson = JSON.parse(data);
            if (parsedJson.status == "400") {
                swal({
                    title: "Region",
                    text: "No se pudo obtener registro de los años activos, reintente en unos minutos.  Si persiste comuniquese con el administrador",
                    type: "error",
                    confirmButtonText: "OK"
                });

            }
            if (parsedJson.status == "OK") {
                var t = parsedJson.data;
                const fechaActual = new Date();
                const anio = fechaActual.getFullYear();
                var valoraPk = 0;
                t.forEach(item => {
                     
                    var option2 = document.createElement("option");
                    option2.text = item.nombre;
                    option2.value = item.pK_Anio;
                    selectanio.add(option2);

                    // select2.add(option2);
                    if (anio == item.nombre) {
                        valoraPk = item.pK_Anio;
                       
                    }

                    
                });
                selectanio.value = valoraPk;

            }
            if (data.includes("not authorized")) {
                swal("No autorizado", "El usuario debe cerrar la sesión e ingresar. Recuerde que solo tiene 10 minutos antes de que se bloquee otra vez", "error");
            }

        });
}
