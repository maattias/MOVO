// Sustituye a los PHP y MySQL: datos locales en el navegador
(()=>{const K='movo-db-v1',hoy=()=>new Date().toISOString().slice(0,10);
const sv=(id,cat,prest,nom,precio,desc)=>({id_servicio:id,id_categoria:cat,id_prestador:prest,nombre_servicio:nom,precio_servicio:precio,descripcion_corta:desc,descripcion_larga:desc+' Atención a domicilio en Temuco.',estado_servicio:'activo'});
const us=(id,n,a,rol,email,genero)=>({idUsuarios:id,nombres:n,apellidos:a,rol,email,genero,rut:'11.111.111-'+id,direccion:'Temuco',telefono:''});
const base=()=>({yo:1,usuarios:[us(1,'Camila','Rojas','cliente','cliente@movo.cl','Femenino'),us(2,'Diego','Fuentes','empresa','empresa@movo.cl','Masculino'),us(3,'Alex','Soto','admin','admin@movo.cl','Otro')],
servicios:[1,2,3,4,5,6,7,8].map(c=>sv(c,c,2,'Servicio de '+(window.CATS?.[c-1]||'categoría '+c),10000+c*2500,'Trabajo profesional con presupuesto claro.')),
solicitudes:[{id_solicitud:1,id_servicio:1,id_solicitante:1,id_prestador:2,servicio_solicitado:'Servicio de categoría 1',fecha_solicitud:hoy(),estado_solicitud:'Pendiente'}],
completados:[{id_completado:1,id_servicio:2,servicio_completado:'Servicio de categoría 2',ganancia:15000,id_cliente:1,id_prestador:2,fecha_completado:hoy(),comentado:'no',calificacion:null,reseña:''}],contactos:[]});
let db;try{db=JSON.parse(localStorage.getItem(K))}catch{}db=db||base();
const save=()=>{try{localStorage.setItem(K,JSON.stringify(db))}catch{}};save();
const yo=()=>db.usuarios.find(u=>u.idUsuarios===db.yo)||db.usuarios[0];
const next=(a,k)=>Math.max(0,...a.map(x=>x[k]))+1;
const nombre=id=>{const u=db.usuarios.find(x=>x.idUsuarios==id);return u?u.nombres+' '+u.apellidos:'Proveedor'};
const cuenta=(a,k)=>a.reduce((o,x)=>(o[x[k]]=(o[x[k]]||0)+1,o),{});
const R={
'login.php':d=>{const u=db.usuarios.find(x=>x.email===d.email);if(!u)return{success:false,message:'Usuario no encontrado.'};db.yo=u.idUsuarios;return{success:true,message:'Inicio de sesión exitoso.'}},
'registro.php':d=>{if(db.usuarios.some(x=>x.email===d.email))return{success:false,message:'El correo ya está registrado.'};const{password,contrasena,confirmPassword,...r}=d;const u={rol:'cliente',...r,idUsuarios:next(db.usuarios,'idUsuarios')};db.usuarios.push(u);db.yo=u.idUsuarios;return{success:true,message:'Registro exitoso.'}},
'reseñas.php':()=>({hasPendingReviews:db.completados.some(c=>c.id_cliente===db.yo&&c.comentado==='no')}),
'obtener.php':()=>db.servicios.filter(s=>s.id_prestador===2),
'agregar.php':d=>{const id=next(db.servicios,'id_servicio');db.servicios.push({...d,id_servicio:id,id_categoria:+d.id_categoria,id_prestador:2,estado_servicio:'en revision'});return{success:true,id_servicio:id}},
'editar.php':d=>{const s=db.servicios.find(x=>x.id_servicio==d.id);if(!s)return{success:false,error:'No encontrado'};const{id,...r}=d;Object.assign(s,r,{id_categoria:+r.id_categoria});return{success:true}},
'eliminar.php':d=>{db.servicios=db.servicios.filter(x=>x.id_servicio!=d.id);return{success:true}},
'Solicitudes.php':()=>({success:true,data:db.solicitudes.map(s=>({id_solicitud:s.id_solicitud,id_solicitante:s.id_solicitante,fecha:s.fecha_solicitud,nombre_servicio:s.servicio_solicitado,estado:s.estado_solicitud}))}),
'cambiar_estado.php':d=>{const s=db.solicitudes.find(x=>x.id_solicitud==d.id);if(!s||s.estado_solicitud==='Finalizado')return{success:false,message:'No se puede completar.'};s.estado_solicitud='Finalizado';db.completados.push({id_completado:next(db.completados,'id_completado'),id_servicio:s.id_servicio,servicio_completado:s.servicio_solicitado,ganancia:+(db.servicios.find(x=>x.id_servicio===s.id_servicio)?.precio_servicio||0),id_cliente:s.id_solicitante,id_prestador:s.id_prestador,fecha_completado:hoy(),comentado:'no',calificacion:null});return{success:true,message:'Solicitud completada exitosamente'}},
'Ganancias.php':()=>{const g=db.completados.reduce((o,c)=>(o[c.servicio_completado]=(o[c.servicio_completado]||0)+ +c.ganancia,o),{});return{servicios:Object.keys(g),ganancias:Object.values(g)}},
'Calificacion.php':()=>Object.fromEntries([1,2,3,4,5].map(n=>['estrellas'+n,db.completados.filter(c=>Math.floor(c.calificacion)===n).length])),
'Estadisticas.php':()=>{const s=Array(12).fill(0);db.completados.forEach(c=>s[+c.fecha_completado.slice(5,7)-1]++);return{meses:'Enero Febrero Marzo Abril Mayo Junio Julio Agosto Septiembre Octubre Noviembre Diciembre'.split(' '),servicios:s}},
'Resumen.php':()=>{const n=db.completados.filter(c=>c.calificacion);return{total_servicios:db.completados.length,promedio_calificacion:+(n.reduce((a,c)=>a+ +c.calificacion,0)/(n.length||1)).toFixed(1),servicios_mas_solicitados:Object.entries(cuenta(db.completados,'servicio_completado')).map(([servicio,cantidad])=>({servicio,cantidad})).slice(0,5)}},
'MostrarUsuarios.php':()=>db.usuarios,
'ActualizarUsuario.php':d=>{const u=db.usuarios.find(x=>x.idUsuarios==d.idUsuarios);u&&Object.assign(u,{nombres:d.nombres,apellidos:d.apellidos,email:d.email});return'Usuario actualizado correctamente.'},
'eliminarUsuario.php':d=>{if(d.idUsuarios==db.yo)return'No puedes eliminar la cuenta en uso.';db.usuarios=db.usuarios.filter(x=>x.idUsuarios!=d.idUsuarios);return'Usuario eliminado correctamente.'},
'servicios.php':()=>db.servicios,
'ActualizarServicio.php':d=>{const s=db.servicios.find(x=>x.id_servicio==d.id_servicio);s&&Object.assign(s,d,{id_servicio:s.id_servicio});return'Servicio actualizado correctamente'},
'infopedidos.php':()=>({Solicitados:db.solicitudes.length,Completados:db.completados.length}),
'generousuario.php':()=>{const g=cuenta(db.usuarios,'genero');return{Masculino:g.Masculino||0,Femenino:g.Femenino||0,Otro:g.Otro||0,PrefieroNoDecirlo:g['Prefiero no decirlo']||0}},
'cantidadRol.php':()=>cuenta(db.usuarios,'rol'),
'admin.php':()=>{const p=db.solicitudes.filter(s=>s.estado_solicitud==='Pendiente').length;return{usuariosRegistrados:db.usuarios.length,serviciosActivos:db.servicios.length,serviciosPendientes:p,pedidosPendientes:p,ultimosPedidos:[],solicitudesServicios:[],reportesUsuarios:[]}},
'actualizar_perfil.php':d=>{Object.assign(yo(),d);return'Perfil actualizado con éxito.'},
'OldServ.php':()=>db.completados.filter(c=>c.id_cliente===db.yo).map(c=>({nombre_servicio:c.servicio_completado,fecha_completado:c.fecha_completado,ganancia:c.ganancia})),
'OldRes.php':()=>db.completados.filter(c=>c.id_cliente===db.yo&&c.calificacion).map(c=>({nombre_servicio:c.servicio_completado,fecha_completado:c.fecha_completado,calificacion:c.calificacion,'reseñas':c['reseña']})),
'Disponibilidad.php':d=>{db.horario=d;return{success:true,message:'Horarios actualizados correctamente.'}},
'Comentarios.php':d=>{db.contactos.push(d);return'El formulario se ha enviado correctamente.'},
'proceso_pago.php':d=>{JSON.parse(d.servicios||'[]').forEach(x=>{const s=db.servicios.find(y=>y.id_servicio==(x.servicioId??x.id_servicio));s&&db.solicitudes.push({id_solicitud:next(db.solicitudes,'id_solicitud'),id_servicio:s.id_servicio,id_solicitante:db.yo,id_prestador:s.id_prestador,servicio_solicitado:s.nombre_servicio,fecha_solicitud:hoy(),estado_solicitud:'Pendiente'})});return{success:true}}};
const leer=b=>{if(!b)return{};if(b instanceof FormData||b instanceof URLSearchParams)return Object.fromEntries(b);try{return JSON.parse(b)}catch{return Object.fromEntries(new URLSearchParams(b))}};
const llamar=(url,datos)=>{const f=decodeURIComponent(String(url).split('?')[0].split('/').pop());if(!R[f])return null;const r=R[f](datos);save();return r};
const real=window.fetch.bind(window);
window.fetch=(u,o={})=>{const r=llamar(u,leer(o.body));return r===null?real(u,o):Promise.resolve(new Response(typeof r==='string'?r:JSON.stringify(r),{headers:{'Content-Type':typeof r==='string'?'text/plain':'application/json'}}))};
document.addEventListener('submit',e=>{const a=e.target.getAttribute('action')||'';if(e.defaultPrevented||!a.includes('.php'))return;e.preventDefault();const r=llamar(a,leer(new FormData(e.target)));alert(typeof r==='string'?r:r?.message||'Enviado');e.target.reset()});
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||!a.getAttribute('href').includes('verificador.php'))return;e.preventDefault();const L=window.RAIZ+'Logged/';location.href=L+({admin:'Administrador/vista admin/admin.html',empresa:'Proveedor/VistaPrestador/VistaPrestador.html'}[yo().rol]||'Clientes/Perfil/InfoAcc/Info.html')});
window.MOVO={db:()=>db,save,yo,nombre,llamar};})();

// Escala compacta y sin barra horizontal
(()=>{const s=document.createElement('style');s.textContent='html{zoom:.85}html,body{overflow-x:hidden;max-width:100%}img,video{max-width:100%}@media(max-width:800px){html{zoom:1}header{flex-wrap:wrap}}';document.head.appendChild(s)})();
