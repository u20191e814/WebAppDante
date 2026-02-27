function modificarAnio(item) {
    document.getElementById("Nombre_AnioUpd").value = item.nombre;
    document.getElementById("EstadoAnioUpd").checked = item.status;
    document.getElementById("idAnioUpdate").value = item.pK_Anio;
    //idAnioUpdate
    abrirModal('modalModificarAnio');
}

function RegistrarAnio() {

    var nombre  = $("#Nombre_AnioNew").val();
    var status = document.getElementById("EstadoNew").checked;
    var formData = {
        'nombre': nombre,
        'status': status
    };

    $.ajax(
        {
            type: 'POST', url: '/Home/InsertNewAnio', data: formData,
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
                            title: "Nuevo añ0",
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
                                title: "Nuevo año",
                                text: "¡Se ha registrado correctamente!",
                                type: "success",
                                confirmButtonText: "OK"
                            },
                                function (isConfirm) {
                                    CargarAnioTablas();
                                    cerrarModal('modalNuevoAnio');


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

function CargarAnioTablas() {
    var miTabla = document.getElementById("tablaAniosGestion_body");
    miTabla.replaceChildren();
    

    $.getJSON("/Home/GetYearsTables",
        function (data) {
            var parsedJson = JSON.parse(data);
            if (parsedJson.status == "400") {
                swal({
                    title: "Años",
                    text: "No se pudo obtener registro de los años, reintente en unos minutos.  Si persiste comuniquese con el administrador",
                    type: "error",
                    confirmButtonText: "OK"
                });

            }
            if (parsedJson.status == "OK") {
                var t = parsedJson.data;
                
                 
                t.forEach(item => {
                      
                    var fila = miTabla.insertRow();
                    var celda1 = fila.insertCell();
                    celda1.textContent = item.nombre;
                    var celda3 = fila.insertCell();
                    celda3.textContent = "Deshabilitado";
                    if (item.status == true) {
                        celda3.textContent = "Habilitado";
                    }
                    var celda2 = fila.insertCell();
                    if (esAdministrador == "True") {
                        var actual = 'fa-solid fa-pen-to-square  button1  button1-edit ';
                        var claseEliminar = 'button1 button1-delete fa-regular fa-trash-can';

                        var botonModificar = document.createElement("button");
                        botonModificar.title = "Modificar";
                        botonModificar.onclick = function () { modificarAnio(item) };
                        botonModificar.className = actual;
                        celda2.appendChild(botonModificar);

                        var botonEliminar = document.createElement("button");
                        botonEliminar.title = "Eliminar";
                        botonEliminar.className = claseEliminar;
                        botonEliminar.onclick = function () { eliminarAnio(item) };
                        celda2.appendChild(botonEliminar);
                    }
                });

            }
            if (data.includes("not authorized")) {
                swal("No autorizado", "El usuario debe cerrar la sesión e ingresar. Recuerde que solo tiene 10 minutos antes de que se bloquee otra vez", "error");
            }

        });
}


function UpdateAnioSent() {
    var nombre = $("#Nombre_AnioUpd").val();
    var id_ = $("#idAnioUpdate").val();
    var estado = document.getElementById("EstadoAnioUpd").checked;

    var formData = {
        'nombre': nombre,
        'PK_Anio': id_,
        'status': estado
    };

    $.ajax(
        {
            type: 'POST', url: '/Home/UpdateAnio', data: formData,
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
                            title: "Año",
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
                                title: "Año",
                                text: "¡Se ha guardado correctamente!",
                                type: "success",
                                confirmButtonText: "OK"
                            },
                                function (isConfirm) {
                                    CargarAnioTablas();
                                    cerrarModal('modalModificarAnio');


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

function eliminarAnio(item) {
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
                    type: 'POST', url: '/Home/EliminarAnio?pk_Anio=' + item.pK_Anio,
                    success: function (data) {
                        var parsedJson = JSON.parse(data);
                        if (parsedJson.status == "400") {
                            swal("No eliminado", parsedJson.statusMessage, "error");
                        }
                        if (parsedJson.status == "OK") {

                            CargarAnioTablas();
                            swal("¡Eliminado!", "Ha sido eliminado.", "success");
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

function RegistrarRegion() {

    var region = $("#Nombre_regionNew").val(); 

    var formData = {
        'nombre': region 
    };

    $.ajax(
        {
            type: 'POST', url: '/Home/InsertNewRegion', data: formData,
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
                            title: "Nuevo departamento",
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
                                title: "Nuevo departamento",
                                text: "¡Se ha registrado correctamente!",
                                type: "success",
                                confirmButtonText: "OK"
                            },
                                function (isConfirm) {
                                    cargarRegion();
                                    cerrarModal('modalNuevaRegion');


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

function UpdateRegionSent() {
    var region = $("#Nombre_regionUpdate").val();
    var id_region  = $("#idRegionUpdate").val();

    var formData = {
        'nombre': region,
        'id_region': id_region
    };

    $.ajax(
        {
            type: 'POST', url: '/Home/UpdateRegion', data: formData,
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
                            title: "Departamento",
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
                                title: "Departamento",
                                text: "¡Se ha guardado correctamente!",
                                type: "success",
                                confirmButtonText: "OK"
                            },
                                function (isConfirm) {
                                    cargarRegion();
                                    cerrarModal('modalEditarRegion');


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
function modificarRegion(item) {

    document.getElementById("Nombre_regionUpdate").value = item.nombre;
    document.getElementById("idRegionUpdate").value = item.id_region;
    abrirModal('modalEditarRegion');
}

function eliminarRegion(item) {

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
                    type: 'POST', url: '/Home/EliminarRegion?id_region=' + item.id_region,
                    success: function (data) {
                        var parsedJson = JSON.parse(data);
                        if (parsedJson.status == "400") {
                            swal("No eliminado", parsedJson.statusMessage, "error");
                        }
                        if (parsedJson.status == "OK") {
                                                         
                            cargarRegion();
                            swal("¡Eliminado!", "Ha sido eliminado.", "success");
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

function modificarProvincia(item) {
    document.getElementById("Nombre_provinciaUpdate").value = item.nombre;
    document.getElementById("idProvinciaUpdate").value = item.id_provincia;
    abrirModal('modalEditarProvincia');
}
function RegistrarProvincia() {

    var provincia = $("#Nombre_ProvinciaNew").val();
    var id_region = document.getElementById("idRegionForProvince").value;
    var formData = {
        'nombre': provincia,
        'id_region':id_region
    };

    $.ajax(
        {
            type: 'POST', url: '/Home/InsertNewProvincia', data: formData,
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
                            title: "Nueva provincia",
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
                                title: "Nuevo provincia",
                                text: "¡Se ha registrado correctamente!",
                                type: "success",
                                confirmButtonText: "OK"
                            },
                                function (isConfirm) {
                                    CargarProviciasGestion();
                                    cerrarModal('modalNuevaProvincia');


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

function UpdateProvinciaSent() {
    var nombre = $("#Nombre_provinciaUpdate").val();
    var id_provincia = $("#idProvinciaUpdate").val();

    var formData = {
        'nombre': nombre,
        'id_provincia': id_provincia
    };

    $.ajax(
        {
            type: 'POST', url: '/Home/UpdateProvincia', data: formData,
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
                            title: "Provincia",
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
                                title: "Provincia",
                                text: "¡Se ha guardado correctamente!",
                                type: "success",
                                confirmButtonText: "OK"
                            },
                                function (isConfirm) {
                                    CargarProviciasGestion();
                                    cerrarModal('modalEditarProvincia');


                                });


                        }

                    }
                }
                catch (error) {
                    swal({
                        title: "Nueva Provincia",
                        text: "Error en el servicio",
                        type: "error",
                        confirmButtonText: "OK"
                    });
                }
            }
        }
    );

} 

function eliminarProvincia(item) {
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
                    type: 'POST', url: '/Home/EliminarProvincia?id_provincia=' + item.id_provincia,
                    success: function (data) {
                        var parsedJson = JSON.parse(data);
                        if (parsedJson.status == "400") {
                            swal("No eliminado", parsedJson.statusMessage, "error");
                        }
                        if (parsedJson.status == "OK") {

                            CargarProviciasGestion();
                            swal("¡Eliminado!", "Ha sido eliminado.", "success");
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


function CargarProviciasGestion() {
    document.getElementById("Nombre_ProvinciaNew").value = "";
    var miTabla = document.getElementById("tablaProvincias_body");
    miTabla.replaceChildren();
    var id_region = document.getElementById("idRegionForProvince").value;
    $.getJSON("/Home/GetProvincia", { id_region: id_region },
        function (data) {
            var parsedJson = JSON.parse(data);
            if (parsedJson.status == "400") {
                swal({
                    title: "Provincia",
                    text: "No se pudo obtener provincias, reintente en unos minutos.  Si persiste comuniquese con el administrador",
                    type: "error",
                    confirmButtonText: "OK"
                });

            }
            if (parsedJson.status == "OK") {
                var t = parsedJson.data;

                t.forEach(item => {
                    var fila = miTabla.insertRow();
                    var celda1 = fila.insertCell();
                    celda1.textContent = item.nombre;
                    var celda2 = fila.insertCell();
                    if (esAdministrador == "True") {
                        var actual = 'fa-solid fa-pen-to-square  button1  button1-edit ';
                        var claseEliminar = 'button1 button1-delete fa-regular fa-trash-can';

                        var botonModificar = document.createElement("button");
                        botonModificar.title = "Modificar";
                        botonModificar.onclick = function () { modificarProvincia(item) };
                        botonModificar.className = actual;
                        celda2.appendChild(botonModificar);

                        var botonEliminar = document.createElement("button");
                        botonEliminar.title = "Eliminar";
                        botonEliminar.className = claseEliminar;
                        botonEliminar.onclick = function () { eliminarProvincia(item) };
                        celda2.appendChild(botonEliminar);
                    }
                    var botonDistritos = document.createElement("button");
                    botonDistritos.title = "Distritos";
                    botonDistritos.className = "button1 button1-service fa-solid fa-list";
                    botonDistritos.onclick = function () { VerDistritosProvincia(item) };
                    celda2.appendChild(botonDistritos);
                });

                 


            }
            if (data.includes("not authorized")) {
                swal("No autorizado", "El usuario debe cerrar la sesión e ingresar. Recuerde que solo tiene 10 minutos antes de que se bloquee otra vez", "error");
            }

    });


}


function modificarDistrito(item) {
    document.getElementById("Nombre_DistritoUpdate").value = item.nombre;
    document.getElementById("idDistritoUpdate").value = item.id_distrito;
    abrirModal('modalEditarDistrito');
}
function RegistrarDistrito() {

    var distrito = $("#Nombre_DistritoNew").val();
    var id_province = document.getElementById("idProvinceForDistrict").value;
    var formData = {
        'nombre': distrito,
        'id_provincia': id_province
    };

    $.ajax(
        {
            type: 'POST', url: '/Home/InsertNewDistrito', data: formData,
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
                            title: "Nuevo distrito",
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
                                title: "Nuevo distrito",
                                text: "¡Se ha registrado correctamente!",
                                type: "success",
                                confirmButtonText: "OK"
                            },
                                function (isConfirm) {
                                    CargarDistritoGestion();
                                    cerrarModal('modalNuevoDistrito');


                                });


                        }

                    }
                }
                catch (error) {
                    swal({
                        title: "Distrito",
                        text: "Error en el servicio",
                        type: "error",
                        confirmButtonText: "OK"
                    });
                }
            }
        }
    );

}

function UpdateDistritoSent() {
    var nombre = $("#Nombre_DistritoUpdate").val();
    var id_distrito = $("#idDistritoUpdate").val();

    var formData = {
        'nombre': nombre,
        'id_distrito': id_distrito
    };

    $.ajax(
        {
            type: 'POST', url: '/Home/UpdateDistrito', data: formData,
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
                            title: "Distrito",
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
                                title: "Distrito",
                                text: "¡Se ha guardado correctamente!",
                                type: "success",
                                confirmButtonText: "OK"
                            },
                                function (isConfirm) {
                                    CargarDistritoGestion();
                                    cerrarModal('modalEditarDistrito');


                                });


                        }

                    }
                }
                catch (error) {
                    swal({
                        title: "Nuevo Distrito",
                        text: "Error en el servicio",
                        type: "error",
                        confirmButtonText: "OK"
                    });
                }
            }
        }
    );

}

function eliminarDistrito(item) {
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
                    type: 'POST', url: '/Home/EliminarDistrito?id_distrito=' + item.id_distrito,
                    success: function (data) {
                        var parsedJson = JSON.parse(data);
                        if (parsedJson.status == "400") {
                            swal("No eliminado", parsedJson.statusMessage, "error");
                        }
                        if (parsedJson.status == "OK") {

                            CargarDistritoGestion();
                            swal("¡Eliminado!", "Ha sido eliminado.", "success");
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


function CargarDistritoGestion() {
    document.getElementById("Nombre_DistritoNew").value = "";
    var miTabla = document.getElementById("tablaDistritos_body");
    miTabla.replaceChildren();
    var id_provincia = document.getElementById("idProvinceForDistrict").value;
    $.getJSON("/Home/GetDistritos", { id_provincia: id_provincia },
        function (data) {
            var parsedJson = JSON.parse(data);
            if (parsedJson.status == "400") {
                swal({
                    title: "Distritos",
                    text: "No se pudo obtener distritos, reintente en unos minutos.  Si persiste comuniquese con el administrador",
                    type: "error",
                    confirmButtonText: "OK"
                });

            }
            if (parsedJson.status == "OK") {
                var t = parsedJson.data;

                t.forEach(item => {
                    var fila = miTabla.insertRow();
                    var celda1 = fila.insertCell();
                    celda1.textContent = item.nombre;
                    var celda2 = fila.insertCell();
                    if (esAdministrador == "True") {
                        var actual = 'fa-solid fa-pen-to-square  button1  button1-edit ';
                        var claseEliminar = 'button1 button1-delete fa-regular fa-trash-can';

                        var botonModificar = document.createElement("button");
                        botonModificar.title = "Modificar";
                        botonModificar.onclick = function () { modificarDistrito(item) };
                        botonModificar.className = actual;
                        celda2.appendChild(botonModificar);

                        var botonEliminar = document.createElement("button");
                        botonEliminar.title = "Eliminar";
                        botonEliminar.className = claseEliminar;
                        botonEliminar.onclick = function () { eliminarDistrito(item) };
                        celda2.appendChild(botonEliminar);
                    }
                    var botonDistritos = document.createElement("button");
                    botonDistritos.title = "Comunidades";
                    botonDistritos.className = "button1 button1-service fa-solid fa-list";
                    botonDistritos.onclick = function () { VerComunidadesDistrito(item) };
                    celda2.appendChild(botonDistritos);
                });




            }
            if (data.includes("not authorized")) {
                swal("No autorizado", "El usuario debe cerrar la sesión e ingresar. Recuerde que solo tiene 10 minutos antes de que se bloquee otra vez", "error");
            }

        });


}




function modificarComunidad(item) {
    document.getElementById("Nombre_ComunidadUpdate").value = item.nombre;
    document.getElementById("idComunidadUpdate").value = item.id_comunidad;
    abrirModal('modalEditarComunidad');
}
function RegistrarComunidad() {

    var comunidad = $("#Nombre_ComunidadNew").val();
    var id_distrito = document.getElementById("idDistrictForComunidad").value;
    var formData = {
        'nombre': comunidad,
        'id_distrito': id_distrito
    };

    $.ajax(
        {
            type: 'POST', url: '/Home/InsertNewComunidad', data: formData,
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
                            title: "Nueva comunidad",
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
                                title: "Nueva comunidad",
                                text: "¡Se ha registrado correctamente!",
                                type: "success",
                                confirmButtonText: "OK"
                            },
                                function (isConfirm) {
                                    CargarComunidadesGestion();
                                    cerrarModal('modalNuevaComunidad');


                                });


                        }

                    }
                }
                catch (error) {
                    swal({
                        title: "Comunidad",
                        text: "Error en el servicio",
                        type: "error",
                        confirmButtonText: "OK"
                    });
                }
            }
        }
    );

}

function UpdateComunidadSent() {
    var nombre = $("#Nombre_ComunidadUpdate").val();
    var id_comunidad = $("#idComunidadUpdate").val();

    var formData = {
        'nombre': nombre,
        'id_comunidad': id_comunidad
    };

    $.ajax(
        {
            type: 'POST', url: '/Home/UpdateComunidad', data: formData,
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
                            title: "Comunidad",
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
                                title: "Comunidad",
                                text: "¡Se ha guardado correctamente!",
                                type: "success",
                                confirmButtonText: "OK"
                            },
                                function (isConfirm) {
                                    CargarComunidadesGestion();
                                    cerrarModal('modalEditarComunidad');


                                });


                        }

                    }
                }
                catch (error) {
                    swal({
                        title: "Comunidad",
                        text: "Error en el servicio",
                        type: "error",
                        confirmButtonText: "OK"
                    });
                }
            }
        }
    );

}

function eliminarComunidad(item) {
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
                    type: 'POST', url: '/Home/EliminarComunidad?id_comunidad=' + item.id_comunidad,
                    success: function (data) {
                        var parsedJson = JSON.parse(data);
                        if (parsedJson.status == "400") {
                            swal("No eliminado", parsedJson.statusMessage, "error");
                        }
                        if (parsedJson.status == "OK") {

                            CargarComunidadesGestion();
                            swal("¡Eliminado!", "Ha sido eliminado.", "success");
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


function CargarComunidadesGestion() {
    document.getElementById("Nombre_ComunidadNew").value = "";
    var miTabla = document.getElementById("tablaComunidades_body");
    miTabla.replaceChildren();
    var id_distrito = document.getElementById("idDistrictForComunidad").value;
    $.getJSON("/Home/GetComunidades", { id_distrito: id_distrito },
        function (data) {
            var parsedJson = JSON.parse(data);
            if (parsedJson.status == "400") {
                swal({
                    title: "Comunidades",
                    text: "No se pudo obtener comunidades, reintente en unos minutos.  Si persiste comuniquese con el administrador",
                    type: "error",
                    confirmButtonText: "OK"
                });

            }
            if (parsedJson.status == "OK") {
                var t = parsedJson.data;

                t.forEach(item => {
                    var fila = miTabla.insertRow();
                    var celda1 = fila.insertCell();
                    celda1.textContent = item.nombre;
                    var celda2 = fila.insertCell();
                    if (esAdministrador == "True") {
                        var actual = 'fa-solid fa-pen-to-square  button1  button1-edit ';
                        var claseEliminar = 'button1 button1-delete fa-regular fa-trash-can';

                        var botonModificar = document.createElement("button");
                        botonModificar.title = "Modificar";
                        botonModificar.onclick = function () { modificarComunidad(item) };
                        botonModificar.className = actual;
                        celda2.appendChild(botonModificar);

                        var botonEliminar = document.createElement("button");
                        botonEliminar.title = "Eliminar";
                        botonEliminar.className = claseEliminar;
                        botonEliminar.onclick = function () { eliminarComunidad(item) };
                        celda2.appendChild(botonEliminar);
                    }
                   
                });




            }
            if (data.includes("not authorized")) {
                swal("No autorizado", "El usuario debe cerrar la sesión e ingresar. Recuerde que solo tiene 10 minutos antes de que se bloquee otra vez", "error");
            }

        });


}



function VerProvinciasRegion(item) {
    document.getElementById("idRegionForProvince").value = item.id_region;
    CargarProviciasGestion();
    abrirModal('modalProvincias');
}

function VerDistritosProvincia(item) {
    document.getElementById("idProvinceForDistrict").value = item.id_provincia;
    CargarDistritoGestion();
    abrirModal('modalDistritos');

}

function VerComunidadesDistrito(item) {
    document.getElementById("idDistrictForComunidad").value = item.id_distrito;
    CargarComunidadesGestion();
    abrirModal('modalComunidades');
}