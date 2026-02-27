/*<reference path="jsmodal.js" />*/
 
function NuevaInstalacion() {
    abrirModal('modalnuevaInstalacion');
}

function EliminarInstalacion(item) {

    var id = item.id_instalacion;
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
                    type: 'POST', url: '/Home/EliminarInstalacion?id=' + id,
                    success: function (data) {
                        var parsedJson = JSON.parse(data);
                        if (parsedJson.status == "400") {
                            swal("No eliminado", parsedJson.statusMessage, "error");
                        }
                        if (parsedJson.status == "OK") {
                            swal("¡Eliminado!", "La instalación ha sido eliminado.", "success");
                            cargarInstalaciones();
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
function modificarInstalacion(item) {
    viewBag["id_instalacion"] = item.id_instalacion;
     
    document.getElementById("Nombre_completoUpdInstall").value = "";
    document.getElementById("telefonoUpdInstall").value = "";
    document.getElementById("infoadicionalUpdInstall").value = "";
    document.getElementById("commentsUpdInstall").value = "";
    document.getElementById("materialsUpdInstall").value = "";
    document.getElementById("servicioUpdInstall").value = item.servicio;
    document.getElementById("estadoUpdInstall").value = item.statusInstalacion;
    document.getElementById("tecnicosUpdInstalacion").value = item.fk_userAsig;
    document.getElementById("Nombre_completoUpdInstall").value = item.nombre_completo;
    document.getElementById("telefonoUpdInstall").value = item.telefono;
    document.getElementById("infoadicionalUpdInstall").value = item.info_adicional;
    document.getElementById("commentsUpdInstall").value = item.comments;
    document.getElementById("materialsUpdInstall").value = item.materials;

    abrirModal('modalModificarInstalacion');
}

function HistorialInstalacion(id_instalacion) {
    /*var id_instalacion = item.id_instalacion;  */  
    $.getJSON("/Home/GetHistoryInstalls", { id_instalacion: id_instalacion  },
        function (data) {
            var parsedJson = JSON.parse(data);
            if (parsedJson.status == "400") {
                swal({
                    title: "Instalaciones",
                    text: "No se pudo obtener Instalaciones, reintente en unos minutos.  Si persiste comuniquese con el administrador",
                    type: "error",
                    confirmButtonText: "OK"
                });
            }
            if (data.includes("not authorized")) {
                swal("No autorizado", "El usuario debe cerrar la sesión e ingresar. Recuerde que solo tiene 10 minutos antes de que se bloquee otra vez", "error");
            }
            if (parsedJson.status == "OK") {

                const miTabla = document.getElementById("tablaInstalacionHistorial_body");
                miTabla.replaceChildren();
                 
                var t = parsedJson.data;
                t.forEach(item => {
                    var fila = miTabla.insertRow();
                     
                    var celda2 = fila.insertCell();
                    var celda3 = fila.insertCell();
                    var celda4 = fila.insertCell();
                    var celda5 = fila.insertCell();
                    var celda6 = fila.insertCell();
                     
                    var celda8 = fila.insertCell();
                    var celda9 = fila.insertCell();
                    var celda10 = fila.insertCell();
                    var celda11 = fila.insertCell();
                     
                    celda2.textContent = item.fecha_creacion;
                    celda3.textContent = item.nombre_completo;
                    celda4.textContent = item.telefono;
                    celda5.textContent = item.info_adicional;
                    celda6.textContent = item.servicio;
                    celda8.textContent = item.statusInstalacion;
                    if (item.statusInstalacion == "Pendiente") {
                        celda8.className = "text-danger";
                    }
                    else if (item.statusInstalacion == "En proceso") {
                        celda8.className = "text-warning";
                    }
                    else if (item.statusInstalacion == "Finalizado") {
                        celda8.className = "text-success";
                    }
                    
                    celda9.textContent = item.usernameAsig;
                    
                    celda10.textContent = item.materials;
                    celda11.textContent = item.comments;

                  
                });

                 

            }


        }
    );
    abrirModal('HistorialInstalaciones');
}
function cargarInstalaciones() {
    var miTabla = document.getElementById("tablaInstalaciones_body");
    miTabla.replaceChildren();
    var pagina = $("#paginasInstalacion").val();
    var resultados = $("#resultadosInstalacion").val();
    var telClient = $("#FiltrarTelClientInstalacion").val();
    if (telClient != "") {
        pagina = 1;
    }

    $.getJSON("/Home/GetInstalls", { pagina: pagina, resultados: resultados, telClient: telClient },
        function (data) {
            var parsedJson = JSON.parse(data);
            if (parsedJson.status == "400") {
                swal({
                    title: "Instalaciones",
                    text: "No se pudo obtener Instalaciones, reintente en unos minutos.  Si persiste comuniquese con el administrador",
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
                    var celda12 = fila.insertCell();
                    celda1.textContent = item.listorder;
                    celda2.textContent = item.nombre_completo;
                    celda3.textContent = item.telefono;
                    celda4.textContent = item.info_adicional;
                    celda5.textContent = item.servicio;
                    celda6.textContent = item.statusInstalacion;
                    if (item.statusInstalacion == "Pendiente") {
                        celda6.className = "text-danger";
                    }
                    else if (item.statusInstalacion == "En proceso") {
                        celda6.className = "text-warning";
                    }
                    else if (item.statusInstalacion == "Finalizado") {
                        celda6.className = "text-success";
                    }
                    celda7.textContent = item.usernameOrig;
                    celda7.style = "text-align: center";
                    celda8.textContent = item.usernameAsig;
                    celda9.textContent = item.fecha_creacion;
                    celda10.textContent = item.materials;
                    celda11.textContent = item.comments;

                    filastotal = item.count_row;
                     
                     
                    if (esAdministrador == "True") {

                        var botonModificar = document.createElement("button");
                        botonModificar.title = "Editar";
                        botonModificar.onclick = function () { modificarInstalacion(item) };
                        botonModificar.className = " fa-solid fa-pen-to-square  button1  button1-edit ";
                        celda12.appendChild(botonModificar);

                        var botonServicios = document.createElement("button");

                        botonServicios.title = "Eliminar";
                        botonServicios.onclick = function () { EliminarInstalacion(item) };
                        botonServicios.className = "fa-regular fa-trash-can button1 button1-delete";
                        celda12.appendChild(botonServicios);
                    }

                    

                   

                    var botonHistorial = document.createElement("button");
                    botonHistorial.title = "Historial";
                    botonHistorial.className = " fa-solid fa-bars button1 button1-Historial ";
                    botonHistorial.onclick = function () { HistorialInstalacion(item.id_instalacion) };
                    celda12.appendChild(botonHistorial);




                });

                var paginas = filastotal / resultados;
                var totalpaginas = parseInt(paginas);
                if (totalpaginas < 1) {
                    totalpaginas = 1;
                }

                var select = document.getElementById("paginasInstalacion");
                let opts = select.options;
                var tamanio = opts.length;
                while (tamanio >= 1) {
                    for (let i = 0; i < tamanio; i++) {
                        select.remove(i);

                    }
                    select = document.getElementById("paginasInstalacion");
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

function udpdateInstalls() {
    var servicio = $("#servicioUpdInstall").val();
    var nombre_completo = $("#Nombre_completoUpdInstall").val();
    var telefono = $("#telefonoUpdInstall").val();
    var info_adicional = $("#infoadicionalUpdInstall").val();
    var fk_userAsig = $("#tecnicosUpdInstalacion").val();
    var comments = $("#commentsUpdInstall").val();
    var materials = $("#materialsUpdInstall").val();
    var estadoUpdInstall = $("#estadoUpdInstall").val();
    var id_instalacion = viewBag["id_instalacion"];

    var Pk_user = fk_user;

    var formData = {
        'statusInstalacion': estadoUpdInstall,
        'servicio': servicio,
        'nombre_completo': nombre_completo,
        'telefono': telefono,
        'info_adicional': info_adicional,
        'fk_userAsig': fk_userAsig,
        'fk_user': Pk_user,
        'comments': comments,
        'materials': materials,
        'id_instalacion': id_instalacion

    };

    $.ajax(
        {
            type: 'POST', url: '/Home/UpdateInstall_form', data: formData,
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
                            title: "Actualizar Instalación",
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
                                title: "Actualizar Instalación",
                                text: "¡Se ha registrado correctamente!",
                                type: "success",
                                confirmButtonText: "OK"
                            },
                                function (isConfirm) {
                                    cargarInstalaciones();
                                    cerrarModal('modalModificarInstalacion');


                                });


                        }

                    }
                }
                catch (error) {
                    swal({
                        title: "Nueva Instalación",
                        text: "Error en el servicio",
                        type: "error",
                        confirmButtonText: "OK"
                    });
                }
            }
        }
    );

}

