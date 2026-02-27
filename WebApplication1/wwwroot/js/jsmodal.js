//Global
function cerrarModal(idModal) {
    document.getElementById(idModal).style.display = 'none';
    document.body.style.overflow = 'auto';
    if (idModal == "modalDeducciones") {
        var id_client = document.getElementById("idclienteService").value;
        cargarServicios(id_client);
    }
    if (idModal == "collapsePagoServicioHistorico")
    {
        var rutaactual = window.location.hash;
        if (rutaactual == "#micuenta")
        {
            var id_client = document.getElementById("idclienteService").value;
            cargarServicios(id_client);
        }
        if (rutaactual =="#Pagos") {
            getPagosPendientesSearch();
        }
    }
}
function abrirModal(idModal) {
    document.getElementById(idModal).style.display = 'block';
    document.body.style.overflow = 'hidden';
}
 
 

 
 

 

 

 

 

 