/** A cortina abre uma vez por carregamento: voltar de outra página, ou da janela e da rádio, não a repete. */
let opened = false;
export const curtainOpened = () => opened;
export const openCurtain = () => {
  opened = true;
};
