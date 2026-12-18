/* Ahuja Infosystems – AI network planner (first estimate) */
(function(){
  var box=document.querySelector(".nplan"); if(!box) return;
  var P={ap6:8260,ap5:5400,sw16:15340,oc200:16520};
  function v(id,d){var el=document.getElementById(id);var n=parseInt(el&&el.value,10);return isNaN(n)||n<0?d:n;}
  function rs(n){return "₹"+Math.round(n).toLocaleString("en-IN");}
  function run(){
    var k=box.dataset.plan, aps, users=v("np_users",100), cams=0, notes=[];
    if(k==="hostel"){var rooms=v("np_rooms",60),floors=Math.max(1,v("np_floors",4)),common=v("np_common",4);
      aps=Math.ceil(rooms/2)+common;
      notes.push("About 1 ceiling access point per 2 rooms + "+common+" for common areas");
      notes.push("Student login portal, per-user speed limit and night schedule on the gateway");
      var swPerFloor=Math.ceil(aps/floors/14)||1; var sw=Math.max(floors,swPerFloor*floors);
    } else {var area=v("np_area",40000),bld=Math.max(1,v("np_bld",1)); cams=v("np_cams",0);
      aps=Math.max(bld,Math.ceil(area/2500));
      notes.push("1 access point per ~2,500 sq ft (outdoor/high-gain APs for sheds & yards)");
      notes.push("VLANs: Office · Production · CCTV · Guest · PA");
      if(bld>1) notes.push("Fiber or wireless bridge between "+bld+" blocks");
      var sw=Math.max(bld,Math.ceil((aps+cams)/14));}
    var ap=users>60||aps>8?"ap6":"ap5", apName=ap==="ap6"?"TP-Link EAP610 WiFi 6":"TP-Link EAP225";
    var gw=users<=100?"ER605":users<=300?"ER7206":"ER8411";
    var ctl=(aps+sw)<=90?"OC200":"OC300";
    var est=aps*P[ap]+sw*P.sw16+(ctl==="OC200"?P.oc200:P.oc200*1.6);
    notes.push("Gateway / firewall suggested: Omada "+gw+(users>100?" with dual-ISP failover":""));
    var o=document.getElementById("np_out");
    o.innerHTML='<div class="npr"><div><b>'+aps+'</b><span>'+apName+' access points</span></div><div><b>'+sw+'</b><span>16-port PoE smart switches</span></div><div><b>1</b><span>Omada '+ctl+' controller</span></div>'+(cams?'<div><b>'+cams+'</b><span>PoE ports for cameras</span></div>':'')+'</div>'+
      '<ul class="ticks">'+notes.map(function(n){return "<li>"+n+"</li>";}).join("")+'</ul>'+
      '<p class="npe">Estimated equipment budget: <b>'+rs(est*0.9)+' – '+rs(est*1.15)+'</b> <small>incl. GST · APs, switches & controller</small></p>'+
      '<div class="hbtn"><a class="btn" href="/quote/">Get exact itemised quote</a><a class="btn wa" href="https://wa.me/917010000793?text='+encodeURIComponent("Hi Ahuja Infosystems, network planner result: "+aps+" APs, "+sw+" PoE switches, "+ctl+", gateway "+gw+". Please send final quotation.")+'">Send to WhatsApp</a></div>';
  }
  document.getElementById("np_go").addEventListener("click",run); run();
})();
