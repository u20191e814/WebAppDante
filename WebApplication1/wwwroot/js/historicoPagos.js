
function ServicioHistoricoPago(item) {


    var id = item.id_servicio;

    viewBag["id_servicio"] = id;
    document.getElementById("PagoServicioHistoricoCabecera").innerText = " - " + item.nombre_completo;
    getservicesHistory(id);
    abrirModal('collapsePagoServicioHistorico');

}
function calculateTotal(detalles) {
    return detalles.reduce((sum, detalle) => sum + detalle.monto, 0);
}

function verEstado(detalles) {
    var estado = detalles[0].isApproved;
    return estado;
    //if (estado === true) {
    //    return "Aprobado";
    //}
    //    return "Pendiente";
   // return detalles.reduce((sum, detalle) => sum + detalle.monto, 0);
}
function groupByNroRecibo(data) {
    const grouped = {};
    data.forEach(item => {
        if (!grouped[item.nroRecibo]) {
            grouped[item.nroRecibo] = [];
        }
        grouped[item.nroRecibo].push(item);
    });
    //const sortedKeys = Object.keys(grouped).sort((a, b) => b - a);

    //const orderedGrouped = Object.fromEntries(
    //    sortedKeys.map(key => [key, grouped[key]])
    //);

    //return orderedGrouped;
    return grouped;
}
function FacturacionEliminarFromService(id_facturacion) {
     
    swal({
        title: "¿Estás seguro de eliminar el pago?",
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
                    type: 'POST', url: '/Home/EliminarPago?id_facturacion=' + id_facturacion,
                    success: function (data) {
                        var parsedJson = JSON.parse(data);
                        if (parsedJson.status == "400") {
                            swal("No eliminado", parsedJson.statusMessage, "error");
                        }
                        if (parsedJson.status == "OK") {

                            var id_servicio = viewBag["id_servicio"];
                            getservicesHistory(id_servicio);
                            var pk_clients = viewBag["pk_clients"];
                            cargarServicios(pk_clients);
                            swal("¡Eliminado!", "El pago ha sido eliminado.", "success");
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


async function generarBoletaServicioPago(detallesFacturacion) {
    var fact = detallesFacturacion[0];
    var nro = fact.nroRecibo;
    var nombreCliente = document.getElementById("PagoServicioHistoricoCabecera").innerText;
    nombreCliente = nombreCliente.replace(" - ", "");
    document.getElementById("clienteReciboPago").innerText = nombreCliente;
    document.getElementById("servicioReciboPago").innerText = fact.nameTipoPago;
    document.getElementById("fechaReciboPago").innerText = fact.fechaPago;
    document.getElementById("tipoPagoReciboPago").innerText = fact.details;
    document.getElementById("nroReciboPago").innerText = nro;
    //nroReciboPago
    //totalReciboPago
    var suma = calculateTotal(detallesFacturacion);
    document.getElementById("totalReciboPago").innerText =suma;
    const tablabody = document.getElementById("mesesBodyReciboPago");
    tablabody.replaceChildren();
    detallesFacturacion.forEach(item => {
        var fila = tablabody.insertRow();
        var celda0 = fila.insertCell();
        var celda1 = fila.insertCell();
        var celda2 = fila.insertCell();
        var celda3 = fila.insertCell();
        celda0.textContent = item.servicio;
        celda1.textContent = item.nameMonth;
        celda2.textContent = item.nameYear;
        celda3.textContent = item.monto;
    });

    const recibo = document.getElementById('ticket');
    recibo.style.display = 'block';
    
     
    await new Promise(res => setTimeout(res, 100));
    const canvas = await html2canvas(recibo, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff'
    });

    const imgData = canvas.toDataURL('image/png');

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF('portrait', 'mm', 'a5');
    const imgWidth = 148;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
    pdf.save(`Recibo_${nro}.pdf`);

    recibo.style.display = 'none';
}
function downloadRecibo(data) {
    var nuevovalor = data.replace(/\r?\n|\r/g, " ");
    var detalleFacturacion = JSON.parse(nuevovalor);
    //var id = viewBag["id_servicio"];
    generarBoletaServicioPago(detalleFacturacion);
    //var jsonservice = viewBag["datajsonServicios"];
    //var parsedJson = JSON.parse(jsonservice);
    //var t = parsedJson.data;
    //t.forEach(item => {
    //    if (item.id_servicio == id) {
    //        generarBoletaServicioPago(detalleFacturacion);
             
    //    }
    //});
}

function DescargarBoleta(Fact) {
    var id = viewBag["id_servicio"];
    var jsonservice = viewBag["datajsonServicios"];
    var parsedJson = JSON.parse(jsonservice);
    var t = parsedJson.data;
    t.forEach(item => {
        if (item.id_servicio == id) {
            const nro = Fact.id_facturacion;
            const cli = item.nombre_completo;
            const serv = item.servicio;
            const precio = Fact.monto;
            const mes = Fact.nameMonth;
            const anio = Fact.nameYear;
            const tipoPago = Fact.nameTipoPago;
            const fechaPago = Fact.fechaPago;
            let fileName = `Boleta_${nro}.pdf`;

            const docDef = {
                pageSize: 'A5',
                pageMargins: [40, 40, 40, 40],
                content: [
                    { text: 'RECIBO DE PAGO ', style: 'header' },
                    { text: `Nro: ${nro}`, style: 'nroboltera', alignment: 'right', width: '*' },
                    '\n',
                    { text: `Fecha de pago: ${fechaPago}`, width: '*' },
                    // { canvas: [{ type: 'line', x1: 0, y1: 5, x2: 515, y2: 5, lineWidth: 1 }] },, alignment: 'right', , alignment: 'left', , margin: [0, 4]
                    // '\n',
                    { text: `Periodo: ${mes} - ${anio}`, width: '*' },
                    { text: `Cliente: ${cli}`, width: '*' },
                    { text: `Servicio: ${serv}`, width: '*' },
                    { text: `Tipo de pago: ${tipoPago}`, width: '*' },
                    '\n',
                    { text: `Total pagado:S/. ${precio.toFixed(2)}`, style: 'total' },
                    '\n\n',
                    { text: 'Gracias por preferirnos.', alignment: 'center', style: 'footer' }
                ],
                styles: {
                    header: { fontSize: 18, bold: true, margin: [0, 0, 0, 10], color: '#135CA3' },
                    total: { fontSize: 14, bold: true, alignment: 'right', color: '#135CA3' },
                    footer: { fontSize: 10, color: '#555' },
                    nroboltera: { fontSize: 14, bold: true }
                },
                defaultStyle: { font: 'Roboto' }
            };

            pdfMake.createPdf(docDef).getBlob(blob => {
                pdfBlob = blob;
                // Auto-descarga
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = fileName;
                a.click();
                URL.revokeObjectURL(url);


            });


        }
    });

}



function getservicesHistory(id_service) {
    var id = id_service;
     

    $.getJSON("/Home/GetPagosById_service", { id_service: id },
        function (data) {
            var parsedJson = JSON.parse(data);
            if (parsedJson.status == "400" && parsedJson.statusCode != "S5") {
                swal({
                    title: "Pagos",
                    text: "No se pudo obtener pagos según el servicio del cliente, reintente en unos minutos.  Si persiste comuniquese con el administrador",
                    type: "error",
                    confirmButtonText: "OK"
                });

            }
            if (data.includes("not authorized")) {
                swal("No autorizado", "El usuario debe cerrar la sesión e ingresar. Recuerde que solo tiene 10 minutos antes de que se bloquee otra vez", "error");
            }
            if (parsedJson.status == "OK") {
                var t = parsedJson.data;

                const container = document.getElementById('recibos-container');
                const groupedRecibos = groupByNroRecibo(t);

                container.innerHTML = Object.entries(groupedRecibos).sort((a, b) => b[0] - a[0]).map(([nroRecibo, detalles]) => `
                                 <div class="recibo-group" data-recibo="${nroRecibo}">
                                     <div class="recibo-header">
                                         <div class="recibo-info">
                                             <div class="recibo-number">Recibo: #${nroRecibo}</div>
                                               
                                             <div class="recibo-total"> Total: S/. ${calculateTotal(detalles)}</div>

                                             ${ verEstado(detalles) === true ?
                                                 `
                                                 <div class="text-success" style="width: 170px; height: 30px; ">  Estado: Aprobado </div>
                                             ` : `<div class="text-danger" style="width: 170px; height: 30px; ">    Estado: Pendiente </div>
                                                 
                                             `}
                                             ${ esAdministrador === "True" && verEstado(detalles) === false ? `<button class="button1-service button1" onclick="RevisarPago(true,${nroRecibo})"> Aprobar pago 
                                         </button>  <button class="button1-delete button1" onclick="RevisarPago(false,${nroRecibo})"> Rechazar pago
                                         </button>` : `` }
                                         </div>
                                         
                                         <button class="download-btn" onclick="downloadRecibo('${JSON.stringify(detalles).replace(/"/g, '&quot;') }')">
                                             <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                                 <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                                 <polyline points="7 10 12 15 17 10"></polyline>
                                                 <line x1="12" y1="15" x2="12" y2="3"></line>
                                             </svg>
                                             Descargar Recibo
                                         </button>
                                     </div>
                                     <div class ="table-container">
                                         <table class="detalles-table">
                                             <thead>
                                                 <tr>
                                                    <th>Fecha de ingreso</th>
                                                     <th>Fecha de pago</th>
                                                      <th>Servicio</th>
                                                     <th>Tipo de pago</th>
                                                     <th>Monto</th>
                                                     <th>Mes</th>
                                                     <th>Año</th>
                                                     <th>Detalles</th>
                                                      
                                                     ${ esAdministrador === "True" ?` 
                                                     <th>Acciones</th>` : ''}
                                                 </tr>
                                             </thead>
                                             <tbody>
                                                 ${detalles.map(detalle => `
                                                     <tr data-id="${detalle.id_facturacion}">
                                                        <td class="fecha">${detalle.fechaIngresado}</td>
                                                         <td class="fecha">${detalle.fechaPago}</td>
                                                         <td>${detalle.servicio}</td>
                                                         <td>${detalle.nameTipoPago}</td>
                                                         <td class="monto">S/. ${detalle.monto}</td>
                                                         <td>${detalle.nameMonth}</td>
                                                         <td>${detalle.nameYear}</td>
                                                         <td>${detalle.details}</td> 
                                                         <td>
                                                          ${ esAdministrador === "True" ? 
                                                     `<button class="delete-btn" onclick="FacturacionEliminarFromService(${detalle.id_facturacion})">
                                                         <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                                             <polyline points="3 6 5 6 21 6"></polyline>
                                                             <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                                         </svg>
                                                         Eliminar
                                                     </button>` : ''
                                                          }
                                                         
                                                         </td>
                                                     </tr>
                                                 `).join('')}
                                             </tbody>
                                         </table>
                                     </div>
                                 </div>
                             `).join('');

 
                 
            }
        });

}

