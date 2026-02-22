import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FooterBrbcComponent } from '../../componets/footer-brbc/footer-brbc.component';
import { FormsModule } from '@angular/forms';
// Importamos los componentes específicos para asegurar que carguen en el celular
import { 
  IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, 
  IonContent, IonItem, IonLabel, IonSelect, IonSelectOption, 
  IonGrid, IonRow, IonCol, IonInput, IonButton, IonIcon, IonList 
} from '@ionic/angular/standalone'; 

import { Database, ref, push, set } from '@angular/fire/database';
import { addIcons } from 'ionicons';
import { 
  saveOutline, 
  logoWhatsapp, 
  cartOutline, 
  addOutline, 
  trashOutline, 
  downloadOutline,
  refreshOutline 
} from 'ionicons/icons';

@Component({
  selector: 'app-pedidobodega',
  templateUrl: './pedidobodega.page.html',
  styleUrls: ['./pedidobodega.page.scss'],
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
    // Listamos los componentes aquí uno por uno
    IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, 
    IonContent, IonItem, IonLabel, IonSelect, IonSelectOption, 
    IonGrid, IonRow, IonCol, IonInput, IonButton, IonIcon, IonList, FooterBrbcComponent
  ]
})
export class PedidoPage {
  [key: string]: any; 
  private database: Database = inject(Database);

  area: string = '';
  items: any[] = [{ producto: '', cantidad: null }]; 
  guardado: boolean = false;

  constructor() {
    addIcons({ 
      saveOutline, 
      logoWhatsapp, 
      cartOutline, 
      addOutline, 
      trashOutline, 
      downloadOutline,
      refreshOutline 
    });
  }

  agregarFila() {
    this.items.push({ producto: '', cantidad: null });
  }

  eliminarFila(index: number) {
    if (this.items.length > 1) {
      this.items.splice(index, 1);
    }
  }

  async guardarPedido() {
    // 1. Validación exhaustiva
    if (!this.area) {
      alert("Por favor, selecciona un área solicitante.");
      return;
    }

    const productosValidos = this.items.filter(i => i.producto && i.producto.trim() !== '' && i.cantidad > 0);
    
    if (productosValidos.length === 0) {
      alert("Debes ingresar al menos un producto con cantidad válida.");
      return;
    }

    // 2. Preparar datos
    // Formato de fecha para la carpeta: DD-MM-YYYY
    const hoy = new Date();
    const dia = String(hoy.getDate()).padStart(2, '0');
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const anio = hoy.getFullYear();
    const fechaCarpeta = `${dia}-${mes}-${anio}`;
    
    const horaActual = hoy.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });

    // 3. Referencia a Firebase
    // Estructura: pedidos / 12-02-2026 / cocina / [ID_UNICO]
    const ruta = `pedidos/${fechaCarpeta}/${this.area.toLowerCase()}`;
    const dbRef = ref(this.database, ruta);
    const nuevoPedidoRef = push(dbRef);

    try {
      console.log("Intentando guardar en:", ruta);
      
      await set(nuevoPedidoRef, {
        items: productosValidos,
        hora: horaActual,
        timestamp: Date.now(),
        estado: 'pendiente' // Agregamos un estado por defecto
      });
      
      console.log("✅ Guardado exitoso");
      this.guardado = true;
      alert("✅ Pedido registrado en la base de datos.");
      
    } catch (error: any) {
      console.error("❌ Error Firebase:", error);
      alert("Error al guardar: " + error.message);
    }
  }

  enviarWhatsApp() {
    const fecha = new Date().toLocaleDateString('es-CL');
    let listaTexto = '';
    
    this.items.forEach(item => {
      listaTexto += `• *${item.producto}*: ${item.cantidad}\n`;
    });

    const mensaje = `*📦 PEDIDO DE BODEGA*\n` +
                    `--------------------------\n` +
                    `🏢 *Área:* ${this.area.toUpperCase()}\n` +
                    `📅 *Fecha:* ${fecha}\n` +
                    `--------------------------\n` +
                    `${listaTexto}` +
                    `--------------------------\n` +
                    `_Enviado desde App CSB Moneda_`;

    window.open(`https://wa.me/?text=${encodeURIComponent(mensaje)}`, '_blank');
  }

  reiniciarFormulario() {
    this.area = '';
    this.items = [{ producto: '', cantidad: null }];
    this.guardado = false;
  }
}