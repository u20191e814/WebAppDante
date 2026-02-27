function verDetallesPagosPendientes(item)
{
    var id = item.id_servicio;
    viewBag["id_servicio"] = id;
    getservicesHistory(id);
    document.getElementById("PagoServicioHistoricoCabecera").innerText= " - "+ item.nombre_completo;
    abrirModal('collapsePagoServicioHistorico');
}
function RevisarPago(estado, nroRecibo) {
    swal({
        title: "¿Estás seguro de enviar los cambios?",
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
                    type: 'POST', url: '/Home/updateAprobacion?estado=' + estado+ "&nrorecibo="+nroRecibo,
                    success: function (data) {
                        var parsedJson = JSON.parse(data);
                        if (parsedJson.status == "400") {
                            swal("No cambiado", parsedJson.statusMessage, "error");
                        }
                        if (parsedJson.status == "OK") {
                            var id =viewBag["id_servicio"];
                            getservicesHistory(id);
                            
                            swal("¡Estado aprobación!", "El servicio ha sido cambiado.", "success");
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

function getPagosPendientesSearch() {

    $.getJSON("/Home/GetPagosPendientes",
        function (data) {
            const miTabla = document.getElementById("tablaPagosPendientes_body");
            miTabla.replaceChildren();
            var parsedJson = JSON.parse(data);
            if (parsedJson.status == "400"  ) {
                swal({
                    title: "Pagos",
                    text: "No se pudo obtener pagos pendientes, reintente en unos minutos.  Si persiste comuniquese con el administrador",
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

                    var celda2 = fila.insertCell();
                    var celda3 = fila.insertCell();
                    var celda4 = fila.insertCell();
                    var celda5 = fila.insertCell();
                    var celda6 = fila.insertCell();

                    var celda8 = fila.insertCell();
                    var celda9 = fila.insertCell();
                    var celda10 = fila.insertCell();
                    var celda11 = fila.insertCell();

                    celda2.textContent = item.rowNum;
                    celda3.textContent = item.fechaPago;
                    celda4.textContent = item.nombre_completo;
                    celda5.textContent = item.ubicacion;
                    celda6.textContent = item.direccion;
                    celda8.textContent = item.details;
                     

                    celda9.textContent = item.monto;

                    celda10.textContent = item.nroRecibo;
                    var botonHistorial = document.createElement("button");
                    botonHistorial.title = "Ver detalles";
                    botonHistorial.className = " fa-solid fa-bars button1 button1-service ";
                    botonHistorial.onclick = function () { verDetallesPagosPendientes(item) };
                    celda11.appendChild(botonHistorial);


                });



            }
        });


}