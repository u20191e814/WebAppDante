
 
function finalizarTrabajo(jsonStr) {

    viewBag["id_instalacion"] = jsonStr.id_instalacion;
    document.getElementById("Nombre_completoUpdInstallTec").value = "";
    document.getElementById("telefonoUpdInstallTec").value = "";
    document.getElementById("infoadicionalUpdInstallTec").value = "";
    document.getElementById("commentsUpdInstallTec").value = "";
    document.getElementById("materialsUpdInstallTec").value = "";


    document.getElementById("Nombre_completoUpdInstallTec").value = jsonStr.nombre_completo;
    document.getElementById("telefonoUpdInstallTec").value = jsonStr.telefono;
    document.getElementById("infoadicionalUpdInstallTec").value = jsonStr.info_adicional;
    document.getElementById("commentsUpdInstallTec").value = jsonStr.comments;
    document.getElementById("materialsUpdInstallTec").value = jsonStr.materials;
    document.getElementById("servicioUpdInstallTec").value = jsonStr.servicio;
    abrirModal('modalModificarInstalacionTec');
}

function finalizarTrabajoAtencion(jsonStr) {

    viewBag["id_SolicitudAtencion"] = jsonStr.id_SolicitudAtencion;
    document.getElementById("commentsSolicitudAtencionFinalizar").value = "";
    document.getElementById("materialsSolicitudAtencionFinalizar").value = "";
     
    document.getElementById("commentsSolicitudAtencionFinalizar").value = jsonStr.comments;
    document.getElementById("materialsSolicitudAtencionFinalizar").value = jsonStr.materials; 

    abrirModal('modalModificarSolicitudAtencion');
     
}
function cambiarEstadoAProceso(id_instalacion) {
    $.getJSON("/Home/UpdateTrabajoPendToEnProgreso", { id_instalacion: id_instalacion },
        function (data) {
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
                    title: "Actualizar trabajo",
                    text: mensaje,
                    type: "error",
                    confirmButtonText: "OK"
                });
            }
            if (data.includes("not authorized")) {
                swal("No autorizado", "El usuario debe cerrar la sesión e ingresar. Recuerde que solo tiene 10 minutos antes de que se bloquee otra vez", "error");
            }
            if (parsedJson.status == "OK")
            {
                swal({
                    title: "Trabajo Iniciado",
                    text: "¡Se ha registrado correctamente!",
                    type: "success",
                    confirmButtonText: "OK"
                },
                    function (isConfirm) {
                        BuscarTrabajos();
                        


                    });
                

            }


        }
    );
}
function cambiarEstadoAProcesoAtencion(id_SolicitudAtencion) {
    $.getJSON("/Home/UpdateTrabajoPendToEnProgresoAtencion", { id_SolicitudAtencion: id_SolicitudAtencion },
        function (data) {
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
                    title: "Actualizar trabajo",
                    text: mensaje,
                    type: "error",
                    confirmButtonText: "OK"
                });
            }
            if (data.includes("not authorized")) {
                swal("No autorizado", "El usuario debe cerrar la sesión e ingresar. Recuerde que solo tiene 10 minutos antes de que se bloquee otra vez", "error");
            }
            if (parsedJson.status == "OK") {
                swal({
                    title: "Trabajo Iniciado",
                    text: "¡Se ha registrado correctamente!",
                    type: "success",
                    confirmButtonText: "OK"
                },
                    function (isConfirm) {
                        BuscarTrabajos();



                    });


            }


        }
    );
}

function crearCard(trabajo, estado) {
    const jsonString = JSON.stringify(trabajo).replace(/"/g, '&quot;');
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
                <div class="card-header">
                    <div class="card-title">${trabajo.servicio} - Instalación nueva </div>
                    <div class="card-id car-idBack">#${trabajo.id_instalacion}</div>
                </div>
                <div class="card-info">
                    <div class="info-item">
                        <span class="info-label">Fecha de creación:</span>
                        <span class="info-value">${trabajo.fecha_creacion}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Cliente:</span>
                        <span class="info-value">${trabajo.nombre_completo}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Teléfono:</span>
                        <span class="info-value">${trabajo.telefono}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Información adicional:</span>
                        <span class="info-value">${trabajo.info_adicional}</span>
                    </div>
                   
                </div>
                <div class="card-actions">
                    ${estado === 'pendiente' ?
        `<button class="btn btn-warning" onclick="cambiarEstadoAProceso(${trabajo.id_instalacion})">
                            Iniciar Trabajo
                        </button>` : ''}
                    ${estado === 'en-proceso' ?
        `<button class="btn btn-success" onclick="finalizarTrabajo(${jsonString})">
                            Finalizar
                        </button>` : ''}
            ${estado === 'finalizado' ?
                   ` <button class="btn btn-primary" onclick="HistorialInstalacion(${trabajo.id_instalacion})">
                        Ver Detalles
                    </button>` : ''}
                </div>
            `;
    return card;
}
function crearCardSolicitud(atencion, estado) {
    const jsonString = JSON.stringify(atencion).replace(/"/g, '&quot;');
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
                <div class="card-header">
                    <div class="card-title">${atencion.servicio} - Solicitud de atención </div>
                    <div class="card-id car-idAtencionBack">#${atencion.id_SolicitudAtencion}</div>
                </div>
                <div class="card-info">
                    <div class="info-item">
                        <span class="info-label">Fecha de creación:</span>
                        <span class="info-value">${atencion.fecha_creacion}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Dni:</span>
                        <span class="info-value">${atencion.dni}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Cliente:</span>
                        <span class="info-value">${atencion.nombre_completo}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Telefono:</span>
                        <span class="info-value">${atencion.telefono}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Reporta el cliente:</span>
                        <span class="info-value">${atencion.info_cliente}</span>
                    </div>
                    <div class="form-group">
                        <label >Ubicación:</label>                        
                        <span >${atencion.ubicacion}</span>
                    </div>
                     <div class="form-group">
                        <label >Dirección:</label>
                        <span >${atencion.direccion}</span>
                    </div>
                   
                </div>
                <div class="card-actions">
                    ${estado === 'pendiente' ?
        `<button class="btn btn-warning" onclick="cambiarEstadoAProcesoAtencion(${atencion.id_SolicitudAtencion})">
                            Iniciar Trabajo
                        </button>` : ''}
                    ${estado === 'en-proceso' ?
            `<button class="btn btn-success" onclick="finalizarTrabajoAtencion(${jsonString})">
                            Finalizar
                        </button>` : ''}
            ${estado === 'finalizado' ?
        ` <button class="btn btn-primary" onclick="HistorialSolicitudAtencion(${atencion.id_SolicitudAtencion})">
                        Ver Detalles
                    </button>` : ''}
                </div>
            `;
    return card;
}

function BuscarTrabajos() {
    document.getElementById('pendiente-count').innerText = "0";
    var Pk_user = fk_user;
    const secciones = {
        'pendiente': document.getElementById('pendiente-cards'),
        'en-proceso': document.getElementById('proceso-cards'),
        'finalizado': document.getElementById('finalizado-cards')
    };

    // Limpiar contenedores
    Object.values(secciones).forEach(contenedor => {
        contenedor.innerHTML = '';
    });

    var contadorPendientes = 0;
    var contadorEnProceso = 0;
    var contadorFinalizado = 0;
    const contenedorPendientes = secciones['pendiente']; 
    const contenedorEnProceso = secciones['en-proceso'];
    const contenedorFinalizado = secciones['finalizado'];
    $.getJSON("/Home/GetTrabajosPendientes", { pk_user: Pk_user },
        function (data) {
            var parsedJson = JSON.parse(data);
            if (parsedJson.status == "400") {
                swal({
                    title: "Instalaciones",
                    text: "No se pudo obtener Instalaciones pendientes, reintente en unos minutos.  Si persiste comuniquese con el administrador",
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
                    
                    const card =  crearCard(item, 'pendiente');
                    contenedorPendientes.appendChild(card);
                    contadorPendientes++;
                });
                document.getElementById('pendiente-count').innerText = contadorPendientes;
               

            }


        }
    );

    $.getJSON("/Home/GetSolicitudPendientes", { pk_user: Pk_user },
        function (data) {
            var parsedJson = JSON.parse(data);
            if (parsedJson.status == "400") {
                swal({
                    title: "Solicitud de pendientes",
                    text: "No se pudo obtener solicitudes de atención pendientes, reintente en unos minutos.  Si persiste comuniquese con el administrador",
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

                    const card = crearCardSolicitud(item, 'pendiente');
                    contenedorPendientes.appendChild(card);
                    contadorPendientes++;
                });
                document.getElementById('pendiente-count').innerText = contadorPendientes;


            }


        }
    );

    

    $.getJSON("/Home/GetTrabajosEnProceso", { pk_user: Pk_user },
        function (data) {
            var parsedJson = JSON.parse(data);
            if (parsedJson.status == "400") {
                swal({
                    title: "Instalaciones",
                    text: "No se pudo obtener Instalaciones en proceso, reintente en unos minutos.  Si persiste comuniquese con el administrador",
                    type: "error",
                    confirmButtonText: "OK"
                });
            }
            if (data.includes("not authorized")) {
                swal("No autorizado", "El usuario debe cerrar la sesión e ingresar. Recuerde que solo tiene 10 minutos antes de que se bloquee otra vez", "error");
            }
            if (parsedJson.status == "OK") {
                const contenedor = secciones['en-proceso'];

                var t = parsedJson.data;
                
                t.forEach(item => {

                    const card = crearCard(item, 'en-proceso');
                    contenedorEnProceso.appendChild(card);
                    contadorEnProceso++;
                });

                document.getElementById('proceso-count').innerText = contadorEnProceso;

            }


        }
    );

    $.getJSON("/Home/GetSolicitudEnProceso", { pk_user: Pk_user },
        function (data) {
            var parsedJson = JSON.parse(data);
            if (parsedJson.status == "400") {
                swal({
                    title: "Solicitud en proceso",
                    text: "No se pudo obtener solicitudes de atencion en proceso, reintente en unos minutos.  Si persiste comuniquese con el administrador",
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

                    const card = crearCardSolicitud(item, 'en-proceso');
                    contenedorEnProceso.appendChild(card);
                    contadorEnProceso++;
                });
                document.getElementById('proceso-count').innerText = contadorEnProceso;


            }


        }
    );

    

    $.getJSON("/Home/GetTrabajosFinalizados", { pk_user: Pk_user },
        function (data) {
            var parsedJson = JSON.parse(data);
            if (parsedJson.status == "400") {
                swal({
                    title: "Instalaciones",
                    text: "No se pudo obtener Instalaciones finalizados, reintente en unos minutos.  Si persiste comuniquese con el administrador",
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

                    const card = crearCard(item, 'finalizado');
                    contenedorFinalizado.appendChild(card);
                    contadorFinalizado++;
                });

                
                document.getElementById('finalizado-count').innerText = contadorFinalizado;
            }


        }
    );
    $.getJSON("/Home/GetSolicitudFinalizados", { pk_user: Pk_user },
        function (data) {
            var parsedJson = JSON.parse(data);
            if (parsedJson.status == "400") {
                swal({
                    title: "Solicitud de atención",
                    text: "No se pudo obtener solicitud de atenciones finalizados, reintente en unos minutos.  Si persiste comuniquese con el administrador",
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

                    const card = crearCardSolicitud(item, 'finalizado');
                    contenedorFinalizado.appendChild(card);
                    contadorFinalizado++;
                });
                document.getElementById('finalizado-count').innerText = contadorFinalizado;


            }


        }
    );

    

}


function udpdateInstallsTec() {
    var servicio = $("#servicioUpdInstallTec").val();
    var nombre_completo = $("#Nombre_completoUpdInstallTec").val();
    var telefono = $("#telefonoUpdInstallTec").val();
    var info_adicional = $("#infoadicionalUpdInstallTec").val();
    var fk_userAsig = fk_user;
    var comments = $("#commentsUpdInstallTec").val();
    var materials = $("#materialsUpdInstallTec").val();
    var estadoUpdInstall = "Finalizado";
    var id_instalacion = viewBag["id_instalacion"];

    

    var formData = {
        'statusInstalacion': estadoUpdInstall,
        'servicio': servicio,
        'nombre_completo': nombre_completo,
        'telefono': telefono,
        'info_adicional': info_adicional,
        'fk_userAsig': fk_userAsig,
        'fk_user': 0,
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
                                title: "Instalación finalizada",
                                text: "¡Se ha registrado correctamente!",
                                type: "success",
                                confirmButtonText: "OK"
                            },
                                function (isConfirm) {
                                    BuscarTrabajos();
                                    cerrarModal('modalModificarInstalacionTec');


                                });


                        }

                    }
                }
                catch (error) {
                    swal({
                        title: "Instalación finalizada",
                        text: "Error en el servicio",
                        type: "error",
                        confirmButtonText: "OK"
                    });
                }
            }
        }
    );

}

