import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { pedidoService } from '../../services/pedido.service';
import { clienteService } from '../../services/cliente.service';
import { catalogoService } from '../../services/catalogo.service';
import { ClienteDTO, ClienteCreateDTO } from '../../models/cliente.model';
import { CategoriaDTO, TipoProductoDTO } from '../../models/catalogo.model';
import { MedidaPedidoDTO } from '../../models/pedido.model';
import { Card, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import {
  Scissors,
  ArrowLeft,
  UserPlus,
  Plus,
  Trash2,
  Save,
  Ruler,
  Sparkles,
  Info
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage, getFieldErrors } from '../../services/api.client';
import { AxiosError } from 'axios';

export const PedidoCreateWizard: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();

  // Initial Data
  const [clientes, setClientes] = useState<ClienteDTO[]>([]);
  const [categorias, setCategorias] = useState<CategoriaDTO[]>([]);
  const [tiposProducto, setTiposProducto] = useState<TipoProductoDTO[]>([]);
  const [isLoadingInitial, setIsLoadingInitial] = useState(true);
  const [isLoadingTipos, setIsLoadingTipos] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [clienteId, setClienteId] = useState<string>('');
  const [categoriaId, setCategoriaId] = useState<string>('');
  const [tipoProductoId, setTipoProductoId] = useState<string>('');
  const [precio, setPrecio] = useState<string>('');
  const [fechaEstimadaEntrega, setfechaEstimadaEntrega] = useState<string>('');
  const [descripcion, setDescripcion] = useState<string>('');
  const [medidas, setMedidas] = useState<MedidaPedidoDTO[]>([
    { nombreMedida: 'Busto / Pecho', valor: 90, unidad: 'cm' },
    { nombreMedida: 'Cintura', valor: 70, unidad: 'cm' },
    { nombreMedida: 'Cadera', valor: 95, unidad: 'cm' },
  ]);

  // Field validation errors
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Quick Create Client Modal
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [newClient, setNewClient] = useState<ClienteCreateDTO>({
    nombre: '',
    telefono: '',
    email: '',
    direccion: '',
  });
  const [isSavingClient, setIsSavingClient] = useState(false);

  // Fetch initial data
  useEffect(() => {
    const init = async () => {
      try {
        const [clientsRes, catsRes] = await Promise.all([
          clienteService.getClientes({ size: 100 }),
          catalogoService.getCategorias(),
        ]);
        setClientes(clientsRes || []);
        setCategorias(catsRes || []);
      } catch (err) {
        toast.error('Error al cargar datos base', getErrorMessage(err));
      } finally {
        setIsLoadingInitial(false);
      }

    };
    init();
  }, [toast]);

  // Dependent dropdown: Fetch types when category changes
  const handleCategoryChange = async (catId: string) => {
    setCategoriaId(catId);
    setTipoProductoId('');
    if (!catId) {
      setTiposProducto([]);
      return;
    }

    try {
      setIsLoadingTipos(true);
      const res = await catalogoService.getTiposProductoByCategoria(Number(catId));
      setTiposProducto(res);
    } catch (err) {
      toast.error('Error al cargar tipos de producto', getErrorMessage(err));
    } finally {
      setIsLoadingTipos(false);
    }
  };

  // Measurement rows helpers
  const handleAddMedida = () => {
    setMedidas([...medidas, { nombreMedida: '', valor: 0, unidad: 'cm' }]);
  };

  const handleRemoveMedida = (index: number) => {
    setMedidas(medidas.filter((_, i) => i !== index));
  };

  const handleMedidaChange = (index: number, field: keyof MedidaPedidoDTO, value: string | number) => {
    const updated = [...medidas];
    updated[index] = {
      ...updated[index],
      [field]: field === 'valor' ? Number(value) : value,
    };
    setMedidas(updated);
  };

  const applyPreset = (presetType: 'traje' | 'vestido') => {
    if (presetType === 'traje') {
      setMedidas([
        { nombreMedida: 'Pecho / Tórax', valor: 98, unidad: 'cm' },
        { nombreMedida: 'Cintura', valor: 84, unidad: 'cm' },
        { nombreMedida: 'Cadera', valor: 96, unidad: 'cm' },
        { nombreMedida: 'Espalda (Hombro a Hombro)', valor: 44, unidad: 'cm' },
        { nombreMedida: 'Largo Manga', valor: 63, unidad: 'cm' },
        { nombreMedida: 'Largo Pantalón', valor: 102, unidad: 'cm' },
        { nombreMedida: 'Tiro', valor: 26, unidad: 'cm' },
      ]);
      toast.info('Plantilla de Sastrería Masculina/Traje cargada');
    } else {
      setMedidas([
        { nombreMedida: 'Busto', valor: 92, unidad: 'cm' },
        { nombreMedida: 'Bajo Busto', valor: 76, unidad: 'cm' },
        { nombreMedida: 'Cintura', valor: 68, unidad: 'cm' },
        { nombreMedida: 'Cadera', valor: 98, unidad: 'cm' },
        { nombreMedida: 'Largo Talle Delantero', valor: 42, unidad: 'cm' },
        { nombreMedida: 'Largo Total Falda/Vestido', valor: 140, unidad: 'cm' },
        { nombreMedida: 'Contorno Cuello', valor: 36, unidad: 'cm' },
      ]);
      toast.info('Plantilla de Vestido de Gala / Alta Costura cargada');
    }
  };

  // Quick Client Save
  const handleSaveQuickClient = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSavingClient(true);
      const created = await clienteService.createCliente(newClient);
      toast.success('Cliente registrado exitosamente');
      setClientes((prev) => [created, ...prev]);
      setClienteId(String(created.id));
      setIsClientModalOpen(false);
      setNewClient({ nombre: '', telefono: '', email: '', direccion: '' });
    } catch (err) {
      toast.error('Error al registrar cliente', getErrorMessage(err));
    } finally {
      setIsSavingClient(false);
    }
  };

  // Submit Order
  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});

    // Client-side validations
    if (!clienteId) {
      setFieldErrors((prev) => ({ ...prev, clienteId: 'Seleccione un cliente' }));
      toast.warning('Debe seleccionar un cliente para el pedido');
      return;
    }
    if (!categoriaId) {
      setFieldErrors((prev) => ({ ...prev, categoriaId: 'Seleccione una categoría' }));
      return;
    }
    if (!tipoProductoId) {
      setFieldErrors((prev) => ({ ...prev, tipoProductoId: 'Seleccione un tipo de producto' }));
      return;
    }
    if (!precio || Number(precio) < 0) {
      setFieldErrors((prev) => ({ ...prev, precio: 'El precio debe ser un número mayor o igual a 0' }));
      return;
    }
    if (!fechaEstimadaEntrega) {
      setFieldErrors((prev) => ({ ...prev, fechaEstimadaEntrega: 'Indique la fecha estimada de entrega' }));
      return;
    }

    try {
      setIsSubmitting(true);
      const payload = {
        clienteId: Number(clienteId),
        categoriaId: Number(categoriaId),
        tipoProductoId: Number(tipoProductoId),
        precio: Number(precio),

        fechaInicio: new Date().toISOString().split('T')[0],
        fechaEstimadaEntrega: fechaEstimadaEntrega,

        descripcion: descripcion.trim(),

        medidas: medidas.filter(
          (m) => m.nombreMedida.trim() && m.valor > 0
        ),
      };

      const res = await pedidoService.createPedido(payload);
      toast.success(`Pedido ${res.codigo} creado exitosamente`, 'La orden ha sido asignada al taller');
      navigate(`/pedidos/${res.id}`);
    } catch (err: unknown) {
      const errMap = getFieldErrors(err);
      setFieldErrors(errMap);
      toast.error('Error al crear pedido', getErrorMessage(err));
      console.error('🔥 ERROR CREANDO PEDIDO:', err);
      const axiosErr = err as AxiosError;
      console.error(
        '🔥 RESPUESTA BACKEND COMPLETA:',
        JSON.stringify(axiosErr.response?.data, null, 2)
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingInitial) {
    return <LoadingSpinner label="Preparando catálogo y formulario de pedido..." />;
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/pedidos')}
            className="p-2"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold font-serif text-slate-100 flex items-center gap-2">
              Nueva Orden de <span className="gold-gradient-text font-serif">Confección</span>
            </h1>
            <p className="text-xs text-slate-400">
              Registra cliente, prenda a medida, cotización y medidas corporales
            </p>
          </div>
        </div>
      </div>

      {/* Main Form */}
      <form onSubmit={handleSubmitOrder} className="space-y-6">
        {/* Step 1: Cliente & Prenda */}
        <Card variant="glass">
          <CardHeader>
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Scissors className="w-5 h-5" />
              </div>
              <div>
                <CardTitle className="text-base">1. Datos del Cliente & Prenda</CardTitle>
                <CardDescription>Selección de cliente y especificación de catálogo</CardDescription>
              </div>
            </div>
          </CardHeader>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Cliente */}
            <div className="md:col-span-2 space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Cliente Solicitante *
                </label>
                <button
                  type="button"
                  onClick={() => setIsClientModalOpen(true)}
                  className="text-xs text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>+ Registrar Nuevo Cliente</span>
                </button>
              </div>
              <Select
                value={clienteId}
                onChange={(e) => setClienteId(e.target.value)}
                placeholder="-- Seleccione el cliente --"
                error={fieldErrors.clienteId}
                options={clientes.map((c) => ({
                  value: c.id,
                  label: `${c.nombre} (${c.telefono} • ${c.email})`,
                }))}
                required
              />
            </div>

            {/* Categoría */}
            <div>
              <Select
                label="Categoría de Prenda *"
                value={categoriaId}
                onChange={(e) => handleCategoryChange(e.target.value)}
                placeholder="-- Seleccione categoría --"
                error={fieldErrors.categoriaId}
                options={categorias.map((c) => ({
                  value: c.id,
                  label: c.nombre,
                }))}
                required
              />
            </div>

            {/* Tipo de Producto (Dependiente) */}
            <div>
              <Select
                label="Tipo de Producto / Modelo *"
                value={tipoProductoId}
                onChange={(e) => setTipoProductoId(e.target.value)}
                placeholder={
                  !categoriaId
                    ? '-- Seleccione primero la categoría --'
                    : isLoadingTipos
                      ? 'Cargando modelos...'
                      : '-- Seleccione tipo de prenda --'
                }
                disabled={!categoriaId || isLoadingTipos}
                error={fieldErrors.tipoProductoId}
                options={tiposProducto.map((tp) => ({
                  value: tp.id,
                  label: tp.nombre,
                }))}
                required
              />
            </div>

            {/* Precio */}
            <div>
              <Input
                label="Precio Total Acordado (COP) *"
                type="number"
                min="0"
                step="1000"
                placeholder="Ej: 350000"
                value={precio}
                onChange={(e) => setPrecio(e.target.value)}
                error={fieldErrors.precio}
                required
              />
            </div>

            {/* Fecha Estimada */}
            <div>
              <Input
                label="Fecha Estimada de Entrega *"
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={fechaEstimadaEntrega}
                onChange={(e) => setfechaEstimadaEntrega(e.target.value)}
                error={fieldErrors.fechaEstimadaEntrega}
                required
              />
            </div>

            {/* Descripcion del pedido */}
            <div className="md:col-span-2 space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Especificaciones de Diseño & Telas
              </label>
              <textarea
                rows={3}
                className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl p-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500"
                placeholder="Detalles de tela, color, forro, corte, botones y preferencias del cliente..."
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
              />
            </div>
          </div>
        </Card>

        {/* Step 2: Toma de Medidas Corporales */}
        <Card variant="glass">
          <CardHeader>
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Ruler className="w-5 h-5" />
              </div>
              <div>
                <CardTitle className="text-base">2. Toma de Medidas Corporales</CardTitle>
                <CardDescription>Valores antropométricos para el patronaje y confección</CardDescription>
              </div>
            </div>

            {/* Presets */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-400 hidden sm:inline">Plantillas:</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => applyPreset('vestido')}
                leftIcon={<Sparkles className="w-3.5 h-3.5 text-amber-400" />}
              >
                Vestido Gala
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => applyPreset('traje')}
                leftIcon={<Scissors className="w-3.5 h-3.5 text-sky-400" />}
              >
                Sastrería / Traje
              </Button>
            </div>
          </CardHeader>

          {/* Table of measurements */}
          <div className="space-y-3">
            {medidas.map((m, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-900/60 border border-slate-800"
              >
                <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-xs font-mono font-bold text-amber-400 shrink-0">
                  {idx + 1}
                </div>

                <div className="flex-1">
                  <Input
                    placeholder="Nombre de la medida (ej: Busto, Cintura)"
                    value={m.nombreMedida}
                    onChange={(e) => handleMedidaChange(idx, 'nombreMedida', e.target.value)}
                    required
                  />
                </div>

                <div className="w-28 sm:w-36">
                  <Input
                    type="number"
                    step="0.5"
                    min="1"
                    placeholder="Valor"
                    value={m.valor || ''}
                    onChange={(e) => handleMedidaChange(idx, 'valor', e.target.value)}
                    required
                  />
                </div>

                <div className="w-20 sm:w-28">
                  <Select
                    value={m.unidad}
                    onChange={(e) => handleMedidaChange(idx, 'unidad', e.target.value)}
                    options={[
                      { value: 'cm', label: 'cm' },
                      { value: 'pulgadas', label: 'in' },
                    ]}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveMedida(idx)}
                  className="p-2 text-slate-500 hover:text-rose-400 transition-colors"
                  title="Eliminar fila"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddMedida}
              leftIcon={<Plus className="w-4 h-4" />}
              className="w-full border-dashed"
            >
              Agregar Otra Medida
            </Button>
          </div>
        </Card>

        {/* Submit Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="ghost"
            onClick={() => navigate('/pedidos')}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="gold"
            size="lg"
            isLoading={isSubmitting}
            leftIcon={<Save className="w-4 h-4" />}
          >
            Guardar y Registrar Pedido
          </Button>
        </div>
      </form>

      {/* Quick Client Modal */}
      <Modal
        isOpen={isClientModalOpen}
        onClose={() => setIsClientModalOpen(false)}
        title="Registrar Nuevo Cliente"
        description="Agrega rápidamente un cliente para asignarle este pedido"
      >
        <form onSubmit={handleSaveQuickClient} className="space-y-4">
          <Input
            label="Nombre Completo *"
            placeholder="Ej: María Fernanda Gómez"
            value={newClient.nombre}
            onChange={(e) => setNewClient({ ...newClient, nombre: e.target.value })}
            required
          />
          <Input
            label="Teléfono / WhatsApp *"
            placeholder="Ej: +57 310 1234567"
            value={newClient.telefono}
            onChange={(e) => setNewClient({ ...newClient, telefono: e.target.value })}
            required
          />
          <Input
            label="Correo Electrónico *"
            type="email"
            placeholder="ejemplo@gmail.com"
            value={newClient.email}
            onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
            required
          />
          <Input
            label="Dirección de Entrega"
            placeholder="Ej: Calle 45 # 12-34, Bogotá"
            value={newClient.direccion || ''}
            onChange={(e) => setNewClient({ ...newClient, direccion: e.target.value })}
          />

          <div className="flex items-center justify-end gap-3 pt-3">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setIsClientModalOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="gold"
              isLoading={isSavingClient}
            >
              Guardar Cliente
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
