function RegistrarAtencionServicio(item) {
    var id = item.id_servicio;
    document.getElementById("infoclienteSolicitudAtencion").value = "";
    document.getElementById("commentsSolicitudAtencion").value = "";
    document.getElementById("materialsSolicitudAtencion").value = "";
    
    viewBag["id_servicio"] = id;
    document.getElementById("titulosolicitudAtencionByService").textContent = "Solicitudes de atención del cliente: " + item.nombre_completo + " - servicio: "+ item.servicio;
    getSolicitudAtencionServicios(id);
    abrirModal('modalSolicitudAtencion');

}
function modificarSolicitudAtencion(item) {
    viewBag["id_SolicitudAtencion"] = item.id_SolicitudAtencion;
    document.getElementById("tecnicosSolicitudAtencionMof").value = item.fk_userAsig;
    document.getElementById("infoclienteSolicitudAtencionMof").value = item.info_cliente;
    document.getElementById("estadoSolicitudAtencionMof").value = item.statusAtencion;
    document.getElementById("materialsSolicitudAtencionMof").value = item.materials;
    document.getElementById("commentsSolicitudAtencionMof").value = item.comments;
    //tecnicosSolicitudAtencionMof
    abrirModal('ModificarSolicitudAtencion');
}
function EliminarSolicitudAtencion(item) {
    var id = item.id_SolicitudAtencion;
    var id_servicio = viewBag["id_servicio"];
    swal({
        title: "¿Estás seguro de eliminar?",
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
                    type: 'POST', url: '/Home/EliminarSolicitudAtencion?id=' + id,
                    success: function (data) {
                        var parsedJson = JSON.parse(data);
                        if (parsedJson.status == "400") {
                            swal("No eliminado", parsedJson.statusMessage, "error");
                        }
                        if (parsedJson.status == "OK") {
                            swal("¡Eliminado!", "La instalación ha sido eliminado.", "success");
                            if (id_servicio > 0) {
                                getSolicitudAtencionServicios(id_servicio);
                            }
                            else {
                                cargarSolicitudAtencion();
                            }
                        }
                        if (data.includes("not authorized")) {
                            swal("No autorizado", "El usuario debe cerrar la sesión e ingresar. Recuerde que solo tiene 10 minutos antes de que se bloquee otra vez", "error");
                        }

                    }
                });


        } else {
            swal("Cancelado", "La instalación no ha sido eliminado.", "error");
        }
    });
}

function HistorialSolicitudAtencion(id_SolicitudAtencion) {
    var tabla =document.getElementById("tablaSolicitudAtencionHistorial_body");
    tabla.replaceChildren();
    $.getJSON("/Home/GetHistorialSolicitudAtencion", { id_SolicitudAtencion: id_SolicitudAtencion },
        function (data) {
            var parsedJson = JSON.parse(data);
            if (parsedJson.status == "400") {
                swal({
                    title: "Solicitud de atención",
                    text: "No se pudo obtener historial de las solicitudes de atención, reintente en unos minutos.  Si persiste comuniquese con el administrador",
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
                    var fila = tabla.insertRow();

                    var celda1 = fila.insertCell();
                    var celda2 = fila.insertCell();
                    var celda3 = fila.insertCell();
                    var celda4 = fila.insertCell();
                    var celda5 = fila.insertCell();
                    var celda6 = fila.insertCell();
                   

                    celda1.textContent = item.fecha_creacion;
                    celda2.textContent = item.statusAtencion;
                    celda3.textContent = item.usernameAsig;
                    celda4.textContent = item.info_cliente;
                    celda5.textContent = item.materials;
                    celda6.textContent = item.comments;
                    if (item.statusAtencion == "Pendiente") {
                        celda2.className = "text-danger";
                    }
                    else if (item.statusAtencion == "En proceso") {
                        celda2.className = "text-warning";
                    }
                    else if (item.statusAtencion == "Finalizado") {
                        celda2.className = "text-success";
                    }
 

                });



            }


        }
    );
    abrirModal('HistorialSolicitudAtencion');
}

function insertSolicitudAtencion() {
    var id_servicio = viewBag["id_servicio"];
    var fk_userAsig = $("#tecnicosSolicitudAtencion").val();
    var info_cliente = $("#infoclienteSolicitudAtencion").val(); 
    var comments = $("#commentsSolicitudAtencion").val();
    var materials = $("#materialsSolicitudAtencion").val();
    var statusAtencion = "Pendiente"; 


    var formData = {
        'statusAtencion': statusAtencion,
        'id_servicio': id_servicio,  
        'info_cliente': info_cliente,
        'fk_userAsig': fk_userAsig,
        'fk_user': fk_user,
        'comments': comments,
        'materials': materials, 
    };

    $.ajax(
        {
            type: 'POST', url: '/Home/PostSolictudAtencion_form', data: formData,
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
                            title: "Instalación finalizada",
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
                                title: "solicitud de atención",
                                text: "¡Se ha registrado correctamente!",
                                type: "success",
                                confirmButtonText: "OK"
                            },
                                function (isConfirm) {
                                    getSolicitudAtencionServicios(id_servicio);
                                    cerrarModal('nuevaSolicitudAtencion');


                                });


                        }

                    }
                }
                catch (error) {
                    swal({
                        title: "Nueva solicitud de atención",
                        text: "Error en el servicio",
                        type: "error",
                        confirmButtonText: "OK"
                    });
                }
            }
        }
    );

}

function modificarSolicitudAtencionFinalizarSummit() {
    var id_SolicitudAtencion= viewBag["id_SolicitudAtencion"];
    var comments = $("#commentsSolicitudAtencionFinalizar").val();
    var materials = $("#materialsSolicitudAtencionFinalizar").val();;
    var formData = {
        'id_SolicitudAtencion': id_SolicitudAtencion,        
        'comments': comments,
        'materials': materials,
        'statusAtencion':"Finalizado"


    };
    $.ajax(
        {
            type: 'POST', url: '/Home/UpdateSolicitudAtencionDetalles_form', data: formData,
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
                            title: "Actualizar solicitud de atención",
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
                                title: "Actualizar solicitud de atención",
                                text: "¡Se ha registrado correctamente!",
                                type: "success",
                                confirmButtonText: "OK"
                            },
                                function (isConfirm) {
                                    BuscarTrabajos();

                                    cerrarModal('modalModificarSolicitudAtencion');


                                });


                        }

                    }
                }
                catch (error) {
                    swal({
                        title: "Nueva solicitud de atención",
                        text: "Error en el servicio",
                        type: "error",
                        confirmButtonText: "OK"
                    });
                }
            }
        }
    );
 
}
function modificarSolicitudAtencionSumit() {
    var id_SolicitudAtencion = viewBag["id_SolicitudAtencion"];
    var fk_userAsig = $("#tecnicosSolicitudAtencionMof").val();
    var info_cliente = $("#infoclienteSolicitudAtencionMof").val();
    var statusAtencion = $("#estadoSolicitudAtencionMof").val();
    var materials = $("#materialsSolicitudAtencionMof").val();
    var comments = $("#commentsSolicitudAtencionMof").val();   
     
    var formData = {
        'id_SolicitudAtencion': id_SolicitudAtencion,
        'fk_userAsig': fk_userAsig,
        'statusAtencion': statusAtencion,
        'info_cliente': info_cliente, 
        'comments': comments,
        'materials': materials
       

    };

    $.ajax(
        {
            type: 'POST', url: '/Home/UpdateSolicitudAtencion_form', data: formData,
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
                            title: "Actualizar solicitud de atención",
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
                                title: "Actualizar solicitud de atención",
                                text: "¡Se ha registrado correctamente!",
                                type: "success",
                                confirmButtonText: "OK"
                            },
                                function (isConfirm) {
                                    var id_servicio = viewBag["id_servicio"];
                                    if (id_servicio > 0) {
                                        getSolicitudAtencionServicios(id_servicio);
                                    }
                                    else {
                                        cargarSolicitudAtencion();
                                    }
                                    
                                    cerrarModal('ModificarSolicitudAtencion');


                                });


                        }

                    }
                }
                catch (error) {
                    swal({
                        title: "Nueva solicitud de atención",
                        text: "Error en el servicio",
                        type: "error",
                        confirmButtonText: "OK"
                    });
                }
            }
        }
    );

}
function getSolicitudAtencionServicios(id_servicio)
{
    const tablabody = document.getElementById("tablasolicitudAtencionServicios_body");
    tablabody.replaceChildren();
    

    $.getJSON("/Home/GetSolicitudesAtencionByService", { id_servicio: id_servicio },
        function (data) {
            var parsedJson = JSON.parse(data);
            if (parsedJson.status == "400") {
                swal({
                    title: "Solicitudes de atención",
                    text: "No se pudo obtener las solicitudes de atención, reintente en unos minutos.  Si persiste comuniquese con el administrador",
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
                    var fila = tablabody.insertRow();

                    var celda1 = fila.insertCell();
                    var celda2 = fila.insertCell();
                    var celda3 = fila.insertCell();
                    var celda4 = fila.insertCell();
                    var celda5 = fila.insertCell();

                    var celda6 = fila.insertCell();
                    var celda7 = fila.insertCell();
                    var celda8 = fila.insertCell();
                    

                    celda1.textContent = item.fecha_creacion;
                    celda2.textContent = item.statusAtencion;
                    celda3.textContent = item.usernameOrig;
                    celda4.textContent = item.usernameAsig;
                    celda5.textContent ="Cliente menciona: " +item.info_cliente;
                    celda6.textContent = item.materials;
                    celda7.textContent = item.comments;
                    if (item.statusAtencion == "Pendiente") {
                        celda2.className = "text-danger";
                    }
                    else if (item.statusAtencion == "En proceso") {
                        celda2.className = "text-warning";
                    }
                    else if (item.statusAtencion == "Finalizado") {
                        celda2.className = "text-success";
                    }

                    if (esAdministrador == "True") {

                        var botonModificar = document.createElement("button");
                        botonModificar.title = "Editar";
                        botonModificar.onclick = function () { modificarSolicitudAtencion(item) };
                        botonModificar.className = " fa-solid fa-pen-to-square  button1  button1-edit ";
                        celda8.appendChild(botonModificar);

                        var botonServicios = document.createElement("button");

                        botonServicios.title = "Eliminar";
                        botonServicios.onclick = function () { EliminarSolicitudAtencion(item) };
                        botonServicios.className = "fa-regular fa-trash-can button1 button1-delete";
                        celda8.appendChild(botonServicios);
                    }

                    var botonHistorial = document.createElement("button");
                    botonHistorial.title = "Historial";
                    botonHistorial.className = " fa-solid fa-bars button1 button1-Historial ";
                    botonHistorial.onclick = function () { HistorialSolicitudAtencion(item.id_SolicitudAtencion) };
                    celda8.appendChild(botonHistorial);



                });



            }


        }
    );

}

function cargarSolicitudAtencion() {
    var miTabla = document.getElementById("tablaSolicitudAtencion_body");
    miTabla.replaceChildren();
    var pagina = $("#paginasSolicitudAtencion").val();
    var resultados = $("#resultadosSolicitudAtencion").val();
    var telClient = $("#FiltrarSolicitudAtencion").val();
    if (telClient != "") {
        pagina = 1;
    }

    $.getJSON("/Home/GetSolicitudAtencions", { pagina: pagina, resultados: resultados, telClient: telClient },
        function (data) {
            var parsedJson = JSON.parse(data);
            if (parsedJson.status == "400") {
                swal({
                    title: "Solicitudes de atención",
                    text: "No se pudo obtener las solicitudes de atención, reintente en unos minutos.  Si persiste comuniquese con el administrador",
                    type: "error",
                    confirmButtonText: "OK"
                });
            }
            if (data.includes("not authorized")) {
                swal("No autorizado", "El usuario debe cerrar la sesión e ingresar. Recuerde que solo tiene 10 minutos antes de que se bloquee otra vez", "error");
            }
            if (parsedJson.status == "OK") {

                var filastotal = 0;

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
                   // var celda12 = fila.insertCell();
                    celda1.textContent = item.listorder;
                    celda2.textContent = item.fecha_creacion;
                    celda3.textContent = item.statusAtencion;
                    celda4.textContent = item.nombre_completo;
                    celda5.textContent = item.servicio;
                    celda6.textContent = "Reporta: "+ item.info_cliente;
                    if (item.statusAtencion == "Pendiente") {
                        celda3.className = "text-danger";
                    }
                    else if (item.statusAtencion == "En proceso") {
                        celda3.className = "text-warning";
                    }
                    else if (item.statusAtencion == "Finalizado") {
                        celda3.className = "text-success";
                    }
                    celda7.textContent = item.usernameOrig;
                    celda7.style = "text-align: center";
                    celda8.textContent = item.usernameAsig;
                    celda9.textContent = item.materials;
                    celda10.textContent = item.comments;
                    //celda11.textContent = item.comments;

                    filastotal = item.count_row;


                    if (esAdministrador == "True") {

                        var botonModificar = document.createElement("button");
                        botonModificar.title = "Editar";
                        botonModificar.onclick = function () { modificarSolicitudAtencion(item) };
                        botonModificar.className = " fa-solid fa-pen-to-square  button1  button1-edit ";
                        celda11.appendChild(botonModificar);

                        var botonServicios = document.createElement("button");

                        botonServicios.title = "Eliminar";
                        botonServicios.onclick = function () { EliminarSolicitudAtencion(item) };
                        botonServicios.className = "fa-regular fa-trash-can button1 button1-delete";
                        celda11.appendChild(botonServicios);
                    }





                    var botonHistorial = document.createElement("button");
                    botonHistorial.title = "Historial";
                    botonHistorial.className = " fa-solid fa-bars button1 button1-Historial ";
                    botonHistorial.onclick = function () { HistorialSolicitudAtencion(item.id_SolicitudAtencion) };
                    celda11.appendChild(botonHistorial);




                });

                var paginas = filastotal / resultados;
                var totalpaginas = parseInt(paginas);
                if (totalpaginas < 1) {
                    totalpaginas = 1;
                }

                var select = document.getElementById("paginasSolicitudAtencion");
                let opts = select.options;
                var tamanio = opts.length;
                while (tamanio >= 1) {
                    for (let i = 0; i < tamanio; i++) {
                        select.remove(i);

                    }
                    select = document.getElementById("paginasSolicitudAtencion");
                    opts = select.options;
                    tamanio = opts.length;
                }



                for (let i = 1; i <= totalpaginas; i++) {
                    var option = document.createElement("option");
                    option.text = i;
                    option.value = i;
                    if (i == pagina) {
                        option.defaultSelected = true;

                    }
                    select.add(option);
                }

            }


        }
    );
}