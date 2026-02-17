import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormGroup, FormBuilder, Validators } from '@angular/forms';
import { IonicModule, ToastController } from '@ionic/angular';
import { FooterBrbcComponent } from 'src/app/componets/footer-brbc/footer-brbc.component';
 // Ajusta la ruta según tu proyecto
 import { Database, ref, set, push, onValue } from '@angular/fire/database';

@Component({
  selector: 'app-facturas',
  templateUrl: './facturas.page.html',
  styleUrls: ['./facturas.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, ReactiveFormsModule, FooterBrbcComponent]
})
export class FacturasPage implements OnInit {
  segmentModel = 'registro';
  facturaForm!: FormGroup;
  listadoFacturas: any[] = [];
  fechaSeleccionada: string = new Date().toISOString().split('T')[0];

  constructor(
    private fb: FormBuilder,
    private database: Database, // Inyectamos la base de datos
    private toastController: ToastController
  ) {
    this.facturaForm = this.fb.group({
      fechaRecepcion: [this.fechaSeleccionada, Validators.required],
      rutEmisor: ['', Validators.required],
      fechaLlegada: [this.fechaSeleccionada, Validators.required],
      centroCosto: ['', Validators.required],
      valorNeto: [0, [Validators.required, Validators.min(0)]],
      valorFlete: [0],
      valorIva: [0],
      otrosImpuestos: [0],
      total: [0]
    });
  }

  ngOnInit() {
    this.cargarFacturas();
  }

  cargarFacturas() {
    const fechaFormateada = this.fechaSeleccionada.split('T')[0];
    const dbRef = ref(this.database, `facturas/${fechaFormateada}`);
    
    onValue(dbRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        // Convertimos el objeto de Firebase en un array
        this.listadoFacturas = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        }));
      } else {
        this.listadoFacturas = [];
      }
    });
  }

  cambiarFecha(event: any) {
    this.fechaSeleccionada = event.detail.value;
    this.cargarFacturas();
  }

  calcularIva() {
    const neto = this.facturaForm.get('valorNeto')?.value || 0;
    const iva = Math.round(neto * 0.19);
    this.facturaForm.patchValue({ valorIva: iva }, { emitEvent: false });
    this.calcularTotal();
  }

  calcularTotal() {
    const values = this.facturaForm.getRawValue();
    const total = (values.valorNeto || 0) + (values.valorFlete || 0) + (values.valorIva || 0) + (values.otrosImpuestos || 0);
    this.facturaForm.patchValue({ total: total });
  }

  // --- PERSISTENCIA EN BBDD ---
  async guardarFactura() {
    if (this.facturaForm.valid) {
      const data = this.facturaForm.getRawValue();
      const fechaKey = data.fechaRecepcion; // Usamos la fecha de recepción como carpeta principal

      try {
        // Referencia: facturas / 2026-02-16 / [ID_UNICO]
        const dbRef = ref(this.database, `facturas/${fechaKey}`);
        const nuevaFacturaRef = push(dbRef); // Genera un ID automático
        
        await set(nuevaFacturaRef, data);
        
        this.presentToast('Factura guardada correctamente');
        this.resetForm();
        this.segmentModel = 'listado';
      } catch (error) {
        console.error('Error al guardar:', error);
        this.presentToast('Error al conectar con la base de datos');
      }
    }
  }

  resetForm() {
    this.facturaForm.reset({
      fechaRecepcion: new Date().toISOString().split('T')[0],
      fechaLlegada: new Date().toISOString().split('T')[0],
      valorNeto: 0,
      valorFlete: 0,
      valorIva: 0,
      otrosImpuestos: 0,
      total: 0
    });
  }

  async presentToast(msg: string) {
    const toast = await this.toastController.create({
      message: msg,
      duration: 2000,
      position: 'bottom'
    });
    toast.present();
  }

}
