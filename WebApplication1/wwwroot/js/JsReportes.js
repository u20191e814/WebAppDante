let chart;
function buildDatasets(data) {
   
    const servicios = [...new Set(data.map(r => r.servicio))];    
    const estados = [...new Set(data.map(r => r.estado))];
   
    const colorMap = {
        Activo: { bg: '#B5FA93', border: '#388E3C' },
        Cortado: { bg: '#EB8F8F', border: '#D32F2F' },
        Suspendido: { bg: '#EDDB74', border: '#F57C00' }
    };

    return estados.map(est => {
        const values = servicios.map(s =>
            data.find(r => r.servicio === s && r.estado === est)?.cantidad || 0
        );
        return {
            label: est,
            data: values,
            backgroundColor: colorMap[est]?.bg || '#999',
            borderColor: colorMap[est]?.border || '#666',
            borderWidth: 1
        };
    });
}

function cargarGlobal() {
    let today = new Date(); // Format it as YYYY-MM-DD
    let year = today.getFullYear();
    let month = String(today.getMonth() + 1).padStart(2, '0'); // meses empiezan en 0 
    let day = String(today.getDate()).padStart(2, '0'); // Formato YYYY-MM-DD 
    let formattedDate = `${year}-${month}-${day}`;
    document.getElementById("fechareporteCobro").value = formattedDate;

    $.getJSON("/Home/getGlobal",
        function (data) {
            var parsedJson = JSON.parse(data);
            if (parsedJson.status == "400") {
                swal({
                    title: "Información general",
                    text: "No se ha podido recuperar los datos, intente iniciar sesion otra vez, si persiste comunicate con un tecnico",
                    icon: "error"
                    , confirmButtonText: "OK"
                });
                

            }
            if (parsedJson.status == "OK") {
                var t = parsedJson.data; 
                document.getElementById("reportTotalClientes").textContent = t.cantidad_client;
                document.getElementById("reportTotalServicios").textContent = t.cantidad_service;
                document.getElementById("reportCantSerAct").textContent = t.servicio_activo;
                document.getElementById("reportCantSerSusp").textContent = t.servicio_suspendido;
                document.getElementById("reportCantSerCort").textContent = t.servicio_cortado;

                document.getElementById("reportMontoSerAct").textContent = t.monto_activo;
                document.getElementById("reportMontoSerSusp").textContent = t.monto_suspendido;
                document.getElementById("reportMontoSerCort").textContent = t.monto_cortado;
                
                
            }
            if (data.includes("not authorized")) {
                swal({
                    title: "Información general- No autorizado",
                    text: "El usuario debe cerrar la sesión e ingresar.  ",
                    icon: "error",
                    confirmButtonText: "OK"
                });
                
            }

        });

    $.getJSON("/Home/getServicesReport",
        function (data) {
            var parsedJson = JSON.parse(data);
            if (parsedJson.status == "400") {
                swal({
                    title: "Información general",
                    text: "No se ha podido recuperar los datos de los servicios, intente iniciar sesion otra vez, si persiste comunicate con un tecnico",
                    icon: "error"
                    , confirmButtonText: "OK"
                });


            }
            if (parsedJson.status == "OK") {
                var t = parsedJson.data;
                var labels = [];
                var datas = [];
                t.forEach(item => {

                    labels.push(item.serie);
                    datas.push(item.cantidad);
                   
                });
                var dataPrin = {
                    labels: labels,
                    datasets: [{
                        data: datas,
                        backgroundColor: [
                            '#10b981',
                            '#2563eb',
                            '#f59e0b'
                        ]
                    }]
                };
                const total = dataPrin.datasets[0].data.reduce((sum, value) => sum + value, 0);
                document.getElementById('totalValue').textContent = total;
                const productsChart = new Chart(ServiciosCtx, {
                    type: 'doughnut',
                    data: dataPrin,
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: {
                                position: 'top'
                            },
                            tooltip: {
                                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                                titleColor: '#ffffff',
                                bodyColor: '#ffffff',
                                callbacks: {
                                    label: function (context) {
                                        const label = context.label || '';
                                        const value = context.parsed;
                                        const percentage = ((value / total) * 100).toFixed(1);
                                        return `${label}: ${value} (${percentage}%)`;
                                    }
                                }
                            }
                        }
                    }
                    ,
                    plugins: [{
                        
                        afterDraw(chart) {
                            const { ctx, chartArea: { left, right, top, bottom } } = chart;
                            const cx = (left + right) / 2;
                            const cy = (top + bottom) / 2;

                            chart.data.datasets[0].data.forEach((valor, i) => {
                                const meta = chart.getDatasetMeta(0);
                                const arc = meta.data[i];
                                const ang = (arc.startAngle + arc.endAngle) / 2;
                                const radio = (arc.outerRadius + arc.innerRadius) / 2;

                                const x = cx + Math.cos(ang) * radio;
                                const y = cy + Math.sin(ang) * radio;

                                ctx.save();
                                ctx.fillStyle = '#ffffff';
                                ctx.font = 'bold 18px "Segoe UI", Tahoma, Geneva, Verdana, sans-serif';
                                ctx.textAlign = 'center';
                                ctx.textBaseline = 'middle';
                                ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
                                ctx.shadowBlur = 3;
                                ctx.fillText(valor, x, y);
                                ctx.restore();
                            });
                        }
                    }]
                });

            }
            if (data.includes("not authorized")) {
                swal({
                    title: "Información general- No autorizado",
                    text: "El usuario debe cerrar la sesión e ingresar.  ",
                    icon: "error",
                    confirmButtonText: "OK"
                });

            }

        });

    //$.getJSON("/Home/getStatusReport",
    //    function (data) {
    //        var parsedJson = JSON.parse(data);
    //        if (parsedJson.status == "400") {
    //            swal({
    //                title: "Información general",
    //                text: "No se ha podido recuperar los datos del estado, intente iniciar sesion otra vez, si persiste comunicate con un tecnico",
    //                icon: "error"
    //                , confirmButtonText: "OK"
    //            });


    //        }
    //        if (parsedJson.status == "OK") {
    //            var t = parsedJson.data;
    //            var labels = [];
    //            var datas = [];
    //            t.forEach(item => {

    //                labels.push(item.serie);
    //                datas.push(item.cantidad);

    //            });
    //            const productsChart = new Chart(EstadoCtx, {
    //                type: 'doughnut',
    //                data: {
    //                    labels: labels,
    //                    datasets: [{
    //                        data: datas,
    //                        backgroundColor: [
    //                            '#B5FA93',
    //                            '#EB8F8F',
    //                            '#EDDB74'
    //                        ]
    //                    }]
    //                },
    //                options: {
    //                    responsive: true,
    //                    maintainAspectRatio: false,
    //                    plugins: {
    //                        legend: {
    //                            position: 'bottom'
    //                        }
    //                    }
    //                }
    //            });

    //        }
    //        if (data.includes("not authorized")) {
    //            swal({
    //                title: "Información general- No autorizado",
    //                text: "El usuario debe cerrar la sesión e ingresar.  ",
    //                icon: "error",
    //                confirmButtonText: "OK"
    //            });

    //        }

    //    });

    $.getJSON("/Home/getReportService_status",
        function (data) {
            var parsedJson = JSON.parse(data);
            
            if (parsedJson.status == "400") {
                swal({
                    title: "Información general",
                    text: "No se ha podido recuperar los datos del servicio y estado, intente iniciar sesion otra vez, si persiste comunicate con un tecnico",
                    icon: "error"
                    , confirmButtonText: "OK"
                });


            }
            if (parsedJson.status == "OK") {
                var t = parsedJson.data;

                function processData(data) {
                    const servicios = ['Internet', 'Cable', 'Duo'];
                    const estados = ['Activo', 'Suspendido', 'Cortado'];

                    // Crear estructura inicial
                    const processedData = {};
                    servicios.forEach(servicio => {
                        processedData[servicio] = {
                            Activo: 0,
                            Suspendido: 0,
                            Cortado: 0
                        };
                    });

                    // Llenar con los datos
                    data.forEach(item => {
                        if (processedData[item.servicio]) {
                            processedData[item.servicio][item.estado] = item.cantidad;
                        }
                    });

                    return processedData;
                }

                const processedData = processData(t);

                // Preparar datos para Chart.js
                const labels = ['Internet', 'Cable', 'Duo'];
                const datasets = [
                    {
                        label: 'Activo',
                        data: labels.map(label => processedData[label].Activo),
                        backgroundColor: '#B5FA93',
                        /*borderColor: 'rgba(75, 192, 192, 1)',*/
                        borderWidth: 1
                    },
                    {
                        label: 'Suspendido',
                        data: labels.map(label => processedData[label].Suspendido),
                        backgroundColor: '#EDDB74',
                       /* borderColor: 'rgba(255, 206, 86, 1)',*/
                        borderWidth: 1
                    },
                    {
                        label: 'Cortado',
                        data: labels.map(label => processedData[label].Cortado),
                        backgroundColor: '#EB8F8F',
                        /*borderColor: 'rgba(255, 99, 132, 1)',*/
                        borderWidth: 1
                    }
                ];


                // Crear el gráfico
                const ctx = document.getElementById('ChartDistribServEstado').getContext('2d');
                const myChart = new Chart(ctx, {
                    type: 'bar',
                    data: {
                        labels: labels,
                        datasets: datasets
                    },
                    options: {
                        responsive: true,
                        plugins: {
                            //title: {
                            //    display: true,
                            //    text: 'Distribución de Estados por Servicio',
                            //    font: {
                            //        size: 16
                            //    }
                            //},
                            legend: {
                                position: 'top',
                            },
                            tooltip: {
                                callbacks: {
                                    label: function (context) {
                                        let label = context.dataset.label || '';
                                        if (label) {
                                            label += ': ';
                                        }
                                        label += context.parsed.y;

                                        // Calcular porcentaje
                                        const total = context.chart.data.datasets.reduce((sum, dataset) => {
                                            return sum + dataset.data[context.dataIndex];
                                        }, 0);
                                        const percentage = total > 0 ? ((context.parsed.y / total) * 100).toFixed(1) : 0;
                                        label += ` (${percentage}%)`;

                                        return label;
                                    }
                                }
                            }
                        },
                        scales: {
                            //x: {
                            //    title: {
                            //        display: true,
                            //        text: 'Servicios',
                            //        font: {
                            //            size: 14,
                            //            weight: 'bold'
                            //        }
                            //    }
                            //},
                            y: {
                                beginAtZero: true,
                                title: {
                                    display: true,
                                    text: 'Cantidad',
                                    font: {
                                        size: 14,
                                        weight: 'bold'
                                    }
                                },
                                ticks: {
                                    stepSize: 1
                                }
                            }
                        }
                    },
                    plugins: [{
                        // Plugin personalizado para mostrar valores y porcentajes en las barras
                        afterDatasetsDraw: function (chart) {
                            const ctx = chart.ctx;
                            chart.data.datasets.forEach((dataset, i) => {
                                const meta = chart.getDatasetMeta(i);
                                if (!meta.hidden) {
                                    meta.data.forEach((bar, index) => {
                                        const data = dataset.data[index];

                                        // Calcular porcentaje
                                        //const total = chart.data.datasets.reduce((sum, ds) => {
                                        //    return sum + ds.data[index];
                                        //}, 0);
                                       /* const percentage = total > 0 ? ((data / total) * 100).toFixed(1) : 0;*/

                                        // Solo dibujar si hay datos
                                        if (data > 0) {
                                            ctx.fillStyle = '#FFFFFF';
                                            ctx.font = 'bold 18px "Segoe UI", Tahoma, Geneva, Verdana, sans-serif';
                                           /* ctx.font =   ' 12px Arial';*/
                                            ctx.textAlign = 'center';
                                            ctx.textBaseline = 'bottom';
                                            ctx.fillText(`${data} `, bar.x, bar.y - 5);
                                        }
                                    });
                                }
                            });
                        }
                    }]
                });

 

            }
            if (data.includes("not authorized")) {
                swal({
                    title: "Información general- No autorizado",
                    text: "El usuario debe cerrar la sesión e ingresar.  ",
                    icon: "error",
                    confirmButtonText: "OK"
                });

            }

        });

}

function BuscarReporteCobros() {

    var fechareporteCobro = $("#fechareporteCobro").val();
    var periddo = $("#periodocobro").val();
    var cobrador = $("#usuariocobro").val();
    var miTabla = document.getElementById("tablaDetalleReporteCobros_body");
    miTabla.replaceChildren();

    $.getJSON("/Home/getReporteCobros", { fecha: fechareporteCobro, tipo:periddo, id_user:cobrador },
        function (data) {
            var parsedJson = JSON.parse(data);
            if (parsedJson.status == "400") {
                swal({
                    title: "Reporte de cobros",
                    text: "No se ha podido recuperar los datos, intente iniciar sesion otra vez, si persiste comunicate con un tecnico",
                    icon: "error"
                    , confirmButtonText: "OK"
                });


            }
            if (parsedJson.status == "OK") {
                var t = parsedJson.data;
                var totalMonto = 0;
                var totalFilas = 0;
                createChart(t);
                const usuariosUnicos = new Set(t.map(item => item.fk_user)).size;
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
                    celda1.textContent = item.nroFila;
                    celda2.textContent = item.fecha_cobro;
                    celda3.textContent = item.nombre_completo ;
                    celda4.textContent = item.servicio ;
                    celda5.textContent = item.ubicacion;
                    totalMonto = totalMonto + item.monto;
                    celda6.textContent ="S/."+ item.monto;
                    celda6.className = "text-success";
                    celda7.textContent = item.nameMonth ;
                    celda8.textContent = item.nameYear ;
                    celda9.textContent = item.nroRecibo ;
                    celda10.textContent = item.nameTipoPago;
                    celda11.textContent = item.cobrador;
                    celda12.textContent = item.aprobado;
                    totalFilas++;
                    //var celda1 = fila.insertCell();
                });
                document.getElementById("montocobradoreportes").textContent = totalMonto;
                document.getElementById("montocobradoreportesfiltro").textContent = 0;
                document.getElementById("totalCobrosReportes").textContent = totalFilas;
                document.getElementById("cantidadcobradorreportes").textContent = usuariosUnicos;
            }
            if (data.includes("not authorized")) {
                swal({
                    title: "Reporte de cobros- No autorizado",
                    text: "El usuario debe cerrar la sesión e ingresar.  ",
                    icon: "error",
                    confirmButtonText: "OK"
                });

            }

        });



}

// Preparar datos para el gráfico
function prepareChartData(filteredData) {
    const groupedData = {};

    filteredData.forEach(item => {
        const fecha = item.fecha_cobro;
        const usuario = item.fk_user;

        if (!groupedData[fecha]) {
            groupedData[fecha] = {};
        }

        if (!groupedData[fecha][usuario]) {
            groupedData[fecha][usuario] = 0;
        }

        groupedData[fecha][usuario] += item.monto;
    });

    const fechas = Object.keys(groupedData).sort();
    const usuarios = [...new Set(filteredData.map(item => item.fk_user))];

    const datasets = usuarios.map((usuario, index) => {
        const colors = [
            'rgba(102, 126, 234, 0.8)',
            'rgba(118, 75, 162, 0.8)',
            'rgba(255, 99, 132, 0.8)',
            'rgba(54, 162, 235, 0.8)',
            'rgba(255, 206, 86, 0.8)',
            'rgba(10, 126, 234, 0.8)',
            'rgba(118, 75, 100, 0.8)',
            'rgba(200, 99, 132, 0.8)',
            'rgba(54, 162, 185, 0.8)',
            'rgba(200, 200, 86, 0.8)'
        ];
        const resultado = filteredData.filter(u => u.fk_user === usuario)[0];
         
        //var newlabel = groupedData[fecha][usuario];
        return {

            label: resultado.cobrador,
            data: fechas.map(fecha => groupedData[fecha][usuario] || 0),
            backgroundColor: colors[index % colors.length],
            borderColor: colors[index % colors.length].replace('0.8', '1'),
            borderWidth: 2,
            borderRadius: 5,
            borderSkipped: false,
        };
    });

    return { labels: fechas, datasets };
}
// Crear o actualizar gráfico
function createChart(filteredData) {
    //const ctx = document.getElementById('ChartReporteCobros').getContext('2d');
    const chartData = prepareChartData(filteredData);
    try {
        if (chart) {
            chart.destroy();
        }
    }
    catch {

    }
    

    chart = new Chart(reportecobrosCtx, {
        type: 'bar',
        data: chartData,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                 
                legend: {
                    position: 'top',
                    labels: {
                        usePointStyle: true,
                        padding: 20,
                        font: {
                            size: 12
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleColor: 'white',
                    bodyColor: 'white',
                    borderColor: '#667eea',
                    borderWidth: 1,
                    cornerRadius: 10,
                    displayColors: true,
                    callbacks: {
                        label: function (context) {
                            return `${context.dataset.label}: S/ ${context.parsed.y.toFixed(2)}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    //title: {
                    //    display: true,
                    //    text: 'Fecha de Cobro',
                    //    font: {
                    //        size: 14,
                    //        weight: 'bold'
                    //    },
                    //    color: '#2c3e50'
                    //},
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: '#7f8c8d'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Monto (S/)',
                        font: {
                            size: 14,
                            weight: 'bold'
                        },
                        color: '#2c3e50'
                    },
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.1)'
                    },
                    ticks: {
                        color: '#7f8c8d',
                        callback: function (value) {
                            return 'S/ ' + value;
                        }
                    }
                }
            },
            animation: {
                duration: 1000,
                easing: 'easeInOutQuart'
            }
        }
    });
}

function parseNumero(texto) {
    if (!texto) return 0; // Quita cualquier cosa que no sea dígito, punto o coma 
    let limpio = texto.replace("S/.",'').replace(/[^\d.,-]/g, ''); // Si hay coma y punto, asumimos coma decimal (formato es-PE) y quitamos puntos de miles
    if (limpio.includes(',') && limpio.includes('.'))
    {
        limpio = limpio.replace(/\./g, '').replace(',', '.');
    } else if (limpio.includes(',')) { // Solo coma: úsala como decimal
        limpio = limpio.replace(',', '.');
    }
    const n = parseFloat(limpio);
    return isNaN(n) ? 0 : n;
}
function KeyUpfiltrarTablaDetallesCobro() {
    let valor = document.getElementById("filtrarTablaDetallesCobro").value.toLowerCase();
    let filas = document.querySelectorAll("#tablaDetalleReporteCobros tbody tr");
    let total = 0;
    filas.forEach(fila => {
        let textoFila = fila.textContent.toLowerCase();
        fila.style.display = textoFila.includes(valor) ? "" : "none";
        if (fila.style.display != "none") {
            const precioTexto = fila.cells[5].textContent;
            total += parseNumero(precioTexto);
        }
        
    });
    if (valor === "") {
        document.getElementById("montocobradoreportesfiltro").textContent = 0;
    }
    else {
        document.getElementById("montocobradoreportesfiltro").textContent = total;
    }
    
}