
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormGroup, FormBuilder, Validators } from '@angular/forms';
import { IonicModule, ToastController } from '@ionic/angular';
import { FooterBrbcComponent } from 'src/app/componets/footer-brbc/footer-brbc.component';
import { Database, ref, set, push, onValue, Unsubscribe } from '@angular/fire/database';
import { addIcons } from 'ionicons';
import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { 
  personOutline, businessOutline, pieChartOutline, saveOutline, 
  calendarOutline, alertCircleOutline, documentTextOutline, 
  calendarClearOutline, timeOutline, fileTrayOutline, chevronDownOutline,
  searchOutline, filterOutline, swapVerticalOutline
} from 'ionicons/icons';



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
  textoBusqueda: string = ''; // Para el filtro
  private stopListening?: Unsubscribe;

  constructor(
    private fb: FormBuilder,
    private database: Database,
    private toastController: ToastController
  ) {
    addIcons({ 
      personOutline, businessOutline, pieChartOutline, saveOutline, 
      calendarOutline, alertCircleOutline, documentTextOutline, 
      calendarClearOutline, timeOutline, fileTrayOutline, chevronDownOutline,
      searchOutline, filterOutline, swapVerticalOutline
    });
    this.initForm();
  }

  // Getter para filtrar en tiempo real
  get facturasFiltradas() {
    if (!this.textoBusqueda) return this.listadoFacturas;
    
    const busqueda = this.textoBusqueda.toLowerCase();
    return this.listadoFacturas.filter(f => {
      return f.proveedor?.toLowerCase().includes(busqueda) || 
             f.rutEmisor?.toLowerCase().includes(busqueda) ||
             f.fechaLlegada?.includes(busqueda) ||
             f.total?.toString().includes(busqueda) ||
             f.centroCosto?.toLowerCase().includes(busqueda);
    });
  }

  ngOnInit() { this.cargarFacturas(); }

  ngOnDestroy() { if (this.stopListening) this.stopListening(); }

  initForm() {
    this.facturaForm = this.fb.group({
      fechaRecepcion: [this.fechaSeleccionada, Validators.required],
      proveedor: ['', Validators.required],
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

  cargarFacturas() {
    if (this.stopListening) this.stopListening();
    const date = new Date(this.fechaSeleccionada);
    const mesPrefijo = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const dbRef = ref(this.database, 'facturas');
    
    this.stopListening = onValue(dbRef, (snapshot) => {
      const data = snapshot.val();
      const listaTemporal: any[] = [];
      if (data) {
        Object.keys(data).forEach(fechaKey => {
          if (fechaKey.startsWith(mesPrefijo)) {
            const facturasDeEseDia = data[fechaKey];
            Object.keys(facturasDeEseDia).forEach(id => {
              listaTemporal.push({ id, fechaNodo: fechaKey, ...facturasDeEseDia[id] });
            });
          }
        });
        this.listadoFacturas = listaTemporal.sort((a, b) => new Date(b.fechaLlegada).getTime() - new Date(a.fechaLlegada).getTime());
      } else {
        this.listadoFacturas = [];
      }
    });
  }

  // BOTÓN PARA ORDENAR POR CENTRO DE COSTO
  ordenarPorCentroCosto() {
    this.listadoFacturas.sort((a, b) => {
      const ccA = a.centroCosto?.toLowerCase() || '';
      const ccB = b.centroCosto?.toLowerCase() || '';
      return ccA.localeCompare(ccB);
    });
  }

  calcularTotalMensual() {
    return this.facturasFiltradas.reduce((acc, f) => acc + (Number(f.total) || 0), 0);
  }

  // Resto de funciones (cambiarFecha, calcularTotales, guardarFactura, etc.) se mantienen igual...
  cambiarFecha(event: any) {
    this.fechaSeleccionada = event.detail.value.split('T')[0];
    this.cargarFacturas();
  }

  calcularTotales() {
    const neto = Number(this.facturaForm.get('valorNeto')?.value) || 0;
    const flete = Number(this.facturaForm.get('valorFlete')?.value) || 0;
    const otros = Number(this.facturaForm.get('otrosImpuestos')?.value) || 0;
    const iva = Math.round((neto + flete) * 0.19);
    const total = (neto + flete + iva) + otros;
    this.facturaForm.patchValue({ valorIva: iva, total: total }, { emitEvent: false });
  }

  async guardarFactura() {
    if (this.facturaForm.invalid) return;
    const data = this.facturaForm.getRawValue();
    const fechaKey = data.fechaRecepcion; 
    try {
      const dbRef = ref(this.database, `facturas/${fechaKey}`);
      await set(push(dbRef), data);
      this.presentToast('Factura guardada');
      this.resetForm();
      this.segmentModel = 'listado';
    } catch (error) { this.presentToast('Error al guardar'); }
  }

  resetForm() {
    this.facturaForm.reset({
      fechaRecepcion: this.fechaSeleccionada, fechaLlegada: this.fechaSeleccionada,
      proveedor: '', rutEmisor: '', valorNeto: 0, valorFlete: 0, valorIva: 0, otrosImpuestos: 0, total: 0
    });
  }

  async presentToast(msg: string) {
    const toast = await this.toastController.create({ message: msg, duration: 2000, position: 'bottom' });
    toast.present();
  }

  getColorCentroCosto(centro: string): string {
    const colors: { [key: string]: string } = {
      'cocina': '#e74c3c', 'bar': '#3498db', 'administracion': '#f1c40f', 'aseo': '#2ecc71', 'descartables': '#9b59b6'
    };
    return colors[centro?.toLowerCase()] || '#1b365d';
  }
}
