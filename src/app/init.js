(function init(){
  loadState();
  bMigrateV71();
  applyItineraryVersion();
  flightMigrateV72();
  slotIdMigrateV73();
  knMigrateV73();
  prepEnsure();
  goaResortMigrateV73();
  lodgingMigrateV80();
  expMigrateV80();
  contactsMigrateV80();
  v80P0Boot();
  applyPrefs();
  setTab("home");
  setInterval(()=>{ if(currentTab==="home" && !viewDate){ if(typeof homeTick==="function") homeTick(); else render("home"); } }, 60000);
})();
