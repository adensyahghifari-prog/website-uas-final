document.addEventListener("DOMContentLoaded", () => {
  const tombolMenu = document.getElementById("menuToggle");
  const daftarMenu = document.getElementById("navMenu");

  if (tombolMenu && daftarMenu) {
    tombolMenu.addEventListener("click", () => {
      daftarMenu.classList.toggle("terbuka");
    });
  }
});