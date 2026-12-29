// Weiß der Browser schon, dass es neuere Inhalte gibt, wartet er kurz, statt die alten aufblitzen zu lassen.
try{if(sessionStorage.getItem("mn-live")==="1"){var d=document.documentElement;d.classList.add("warten");setTimeout(function(){d.classList.remove("warten")},1800)}}catch(e){}
