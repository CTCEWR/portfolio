function playBGM() {
    const bgm = document.getElementById('bgm');
    bgm.play().catch(err => {
      console.error("Playback failed:", err);
    });

    document.removeEventListener('click', playBGM);
  }

  document.addEventListener('click', playBGM);

  $(function(){
    $(window).fadeThis({speed:1000});
});