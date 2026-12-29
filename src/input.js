export class Input{
 constructor(){this.keys=new Set();addEventListener('keydown',e=>{this.keys.add(e.code);if(e.code.startsWith('Arrow'))e.preventDefault();},{passive:false});
 addEventListener('keyup',e=>this.keys.delete(e.code));addEventListener('blur',()=>this.keys.clear());
 document.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key,down=e=>{e.preventDefault();this.keys.add(k);},up=e=>{e.preventDefault();this.keys.delete(k);};
 b.addEventListener('pointerdown',down);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('pointerleave',up);});}
 down(...codes){return codes.some(c=>this.keys.has(c));}
}