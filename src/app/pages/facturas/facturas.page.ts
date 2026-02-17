

/*
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormGroup, FormBuilder, Validators } from '@angular/forms';
import { IonicModule, ToastController } from '@ionic/angular';
import { FooterBrbcComponent } from 'src/app/componets/footer-brbc/footer-brbc.component';
import { Database, ref, set, push, onValue, Unsubscribe } from '@angular/fire/database';

@Component({
  selector: 'app-facturas',
  templateUrl: './facturas.page.html',
  styleUrls: ['./facturas.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, ReactiveFormsModule, FooterBrbcComponent]
})
export class FacturasPage implements OnInit, OnDestroy {
  segmentModel = 'registro';
  facturaForm!: FormGroup;
  listadoFacturas: any[] = [];
  fechaSeleccionada: string = new Date().toISOString().split('T')[0];
  private stopListening?: Unsubscribe;

  constructor(
    private fb: FormBuilder,
    private database: Database,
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

  ngOnDestroy() {
    if (this.stopListening) this.stopListening();
  }

  // Función para asignar colores por centro de costo
  getColorCentroCosto(centro: string): string {
    switch (centro?.toLowerCase()) {
      case 'cocina': return '#e74c3c'; // Rojo
      case 'bar': return '#3498db';    // Azul
      case 'administracion': return '#f1c40f'; // Amarillo/Dorado
      case 'aseo': return '#2ecc71';   // Verde
      case 'descartables': return '#9b59b6'; // Morado
      default: return '#1b365d';       // Color base
    }
  }

  cargarFacturas() {
    if (this.stopListening) this.stopListening();
    const fechaBusqueda = this.fechaSeleccionada.split('T')[0];
    const dbRef = ref(this.database, `facturas/${fechaBusqueda}`);
    
    this.stopListening = onValue(dbRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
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
    this.facturaForm.patchValue({
      fechaRecepcion: this.fechaSeleccionada.split('T')[0],
      fechaLlegada: this.fechaSeleccionada.split('T')[0]
    });
  }

  calcularTotales() {
    const values = this.facturaForm.getRawValue();
    const neto = Number(values.valorNeto) || 0;
    const flete = Number(values.valorFlete) || 0;
    const otros = Number(values.otrosImpuestos) || 0;

    const iva = Math.round((neto + flete) * 0.19);
    const total = (neto + flete + iva) + otros;

    this.facturaForm.patchValue({
      valorIva: iva,
      total: total
    }, { emitEvent: false });
  }

  async guardarFactura() {
    if (this.facturaForm.valid) {
      const data = this.facturaForm.getRawValue();
      const fechaKey = data.fechaRecepcion.split('T')[0];

      try {
        const dbRef = ref(this.database, `facturas/${fechaKey}`);
        const nuevaFacturaRef = push(dbRef);
        await set(nuevaFacturaRef, data);
        
        this.presentToast('Factura guardada correctamente');
        this.fechaSeleccionada = fechaKey;
        this.cargarFacturas();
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
      fechaRecepcion: this.fechaSeleccionada.split('T')[0],
      fechaLlegada: this.fechaSeleccionada.split('T')[0],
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
}*/

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormGroup, FormBuilder, Validators } from '@angular/forms';
import { IonicModule, ToastController } from '@ionic/angular';
import { FooterBrbcComponent } from 'src/app/componets/footer-brbc/footer-brbc.component';
import { Database, ref, set, push, onValue, Unsubscribe } from '@angular/fire/database';

@Component({
  selector: 'app-facturas',
  templateUrl: './facturas.page.html',
  styleUrls: ['./facturas.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, ReactiveFormsModule, FooterBrbcComponent]
})
export class FacturasPage implements OnInit, OnDestroy {
  segmentModel = 'registro';
  facturaForm!: FormGroup;
  listadoFacturas: any[] = [];
  fechaSeleccionada: string = new Date().toISOString().split('T')[0];
  private stopListening?: Unsubscribe;

  constructor(
    private fb: FormBuilder,
    private database: Database,
    private toastController: ToastController
  ) {
    this.facturaForm = this.fb.group({
      fechaRecepcion: [this.fechaSeleccionada, Validators.required],
      proveedor: ['', Validators.required], // NUEVO CAMPO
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

  ngOnDestroy() {
    if (this.stopListening) this.stopListening();
  }

  getColorCentroCosto(centro: string): string {
    switch (centro?.toLowerCase()) {
      case 'cocina': return '#e74c3c'; 
      case 'bar': return '#3498db';    
      case 'administracion': return '#f1c40f'; 
      case 'aseo': return '#2ecc71';   
      case 'descartables': return '#9b59b6'; 
      default: return '#1b365d';       
    }
  }

  cargarFacturas() {
    if (this.stopListening) this.stopListening();
    const fechaBusqueda = this.fechaSeleccionada.split('T')[0];
    const dbRef = ref(this.database, `facturas/${fechaBusqueda}`);
    
    this.stopListening = onValue(dbRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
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
    this.facturaForm.patchValue({
      fechaRecepcion: this.fechaSeleccionada.split('T')[0],
      fechaLlegada: this.fechaSeleccionada.split('T')[0]
    });
  }

  calcularTotales() {
    const values = this.facturaForm.getRawValue();
    const neto = Number(values.valorNeto) || 0;
    const flete = Number(values.valorFlete) || 0;
    const otros = Number(values.otrosImpuestos) || 0;

    const iva = Math.round((neto + flete) * 0.19);
    const total = (neto + flete + iva) + otros;

    this.facturaForm.patchValue({
      valorIva: iva,
      total: total
    }, { emitEvent: false });
  }

  async guardarFactura() {
    if (this.facturaForm.valid) {
      const data = this.facturaForm.getRawValue();
      const fechaKey = data.fechaRecepcion.split('T')[0];

      try {
        const dbRef = ref(this.database, `facturas/${fechaKey}`);
        const nuevaFacturaRef = push(dbRef);
        await set(nuevaFacturaRef, data);
        
        this.presentToast('Factura guardada correctamente');
        this.fechaSeleccionada = fechaKey;
        this.cargarFacturas();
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
      fechaRecepcion: this.fechaSeleccionada.split('T')[0],
      fechaLlegada: this.fechaSeleccionada.split('T')[0],
      proveedor: '',
      rutEmisor: '',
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
