import React, { useState, useMemo, useCallback } from 'react';
import {
  View, Text, TextInput, StyleSheet, FlatList,
  TouchableOpacity, Pressable, Modal, ScrollView, Alert, Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { MicorrizaRecord } from '../../src/data/types';
import { THEME, FAMILY_COLORS_SCI } from '../../src/utils/theme';
import { useDataset } from '../../src/context/DatasetContext';

// ── Constantes de dominio ────────────────────────────────────────────────────

const FAMILY_OPTIONS = ['Glomeraceae', 'Gigasporaceae', 'Acaulosporaceae', 'Diversisporaceae', 'Claroideoglomeraceae'];
const SPECIES_BY_FAMILY: Record<string, string[]> = {
  Glomeraceae: ['Rhizophagus irregularis', 'Funneliformis mosseae'],
  Gigasporaceae: ['Gigaspora margarita', 'Scutellospora calospora'],
  Acaulosporaceae: ['Acaulospora scrobiculata'],
  Diversisporaceae: ['Diversispora epigaea'],
  Claroideoglomeraceae: ['Claroideoglomus etunicatum'],
};
const HABITAT_OPTIONS = ['Bosque', 'Cultivo', 'Pastizal'];
const TEXTURA_OPTIONS = ['Franco', 'Arcilloso', 'Arenoso'];
const COLOR_OPTIONS = ['Marron', 'Negro', 'Rojo', 'Hialino', 'Blanco-Amarillento', 'Amarillo'];

const EMPTY_FORM: MicorrizaRecord = {
  Familia_Objetivo: 'Glomeraceae',
  Especie: 'Rhizophagus irregularis',
  Latitud: -20,
  Longitud: -60,
  Altitud: 500,
  Habitat: 'Bosque',
  Espora_Diametro_um: 90,
  Espora_Grosor_Pared_um: 3,
  Espora_Color: 'Marron',
  Suelo_pH: 6.5,
  Suelo_Nitrogeno_perc: 0.3,
  Suelo_Textura: 'Franco',
  Gen_Region_ITS: 'Secuencia_FASTA_Simulada_nueva',
};

// ── Pantalla principal ───────────────────────────────────────────────────────

export default function DatosScreen() {
  const { records, addRecord, updateRecord, deleteRecord } = useDataset();

  // Filtros / búsqueda
  const FAMILIES = useMemo(() => ['Todos', ...new Set(records.map((r) => r.Familia_Objetivo))], [records]);
  const HABITATS = useMemo(() => ['Todos', ...new Set(records.map((r) => r.Habitat))], [records]);
  const TEXTURES = useMemo(() => ['Todos', ...new Set(records.map((r) => r.Suelo_Textura))], [records]);

  const [search, setSearch] = useState('');
  const [familyFilter, setFamilyFilter] = useState('Todos');
  const [habitatFilter, setHabitatFilter] = useState('Todos');
  const [textureFilter, setTextureFilter] = useState('Todos');
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [sortField, setSortField] = useState<keyof MicorrizaRecord | null>(null);
  const [sortAsc, setSortAsc] = useState(true);

  // Modal CRUD
  const [modalVisible, setModalVisible] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [form, setForm] = useState<MicorrizaRecord>(EMPTY_FORM);

  // ── Datos filtrados ────────────────────────────────────────────────────────

  const filteredData = useMemo(() => {
    let data = records;
    if (search) {
      const s = search.toLowerCase();
      data = data.filter(
        (r) => r.Especie.toLowerCase().includes(s) || r.Familia_Objetivo.toLowerCase().includes(s)
      );
    }
    if (familyFilter !== 'Todos') data = data.filter((r) => r.Familia_Objetivo === familyFilter);
    if (habitatFilter !== 'Todos') data = data.filter((r) => r.Habitat === habitatFilter);
    if (textureFilter !== 'Todos') data = data.filter((r) => r.Suelo_Textura === textureFilter);
    if (sortField) {
      data = [...data].sort((a, b) => {
        const va = a[sortField], vb = b[sortField];
        if (typeof va === 'number' && typeof vb === 'number') return sortAsc ? va - vb : vb - va;
        return sortAsc ? String(va).localeCompare(String(vb)) : String(vb).localeCompare(String(va));
      });
    }
    return data;
  }, [records, search, familyFilter, habitatFilter, textureFilter, sortField, sortAsc]);

  const handleSort = (field: keyof MicorrizaRecord) => {
    if (sortField === field) setSortAsc(!sortAsc);
    else { setSortField(field); setSortAsc(true); }
  };

  // ── CRUD handlers ──────────────────────────────────────────────────────────

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setEditingIndex(null);
    setModalVisible(true);
  };

  const openEdit = (globalIndex: number) => {
    setForm({ ...records[globalIndex] });
    setEditingIndex(globalIndex);
    setModalVisible(true);
  };

  const handleSave = () => {
    // Validación básica
    if (!form.Especie || !form.Familia_Objetivo) {
      Alert.alert('Error', 'Completa los campos obligatorios.');
      return;
    }
    if (editingIndex !== null) {
      updateRecord(editingIndex, form);
    } else {
      addRecord(form);
    }
    setModalVisible(false);
    setExpandedIndex(null);
  };

  const handleDelete = (globalIndex: number) => {
    Alert.alert(
      'Eliminar registro',
      `¿Eliminar ${records[globalIndex].Especie}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            deleteRecord(globalIndex);
            setExpandedIndex(null);
          },
        },
      ]
    );
  };

  // ── Render fila ────────────────────────────────────────────────────────────

  const renderItem = useCallback(
    ({ item, index }: { item: MicorrizaRecord; index: number }) => {
      const isExpanded = expandedIndex === index;
      // El índice en records[] puede diferir si hay filtros, buscamos el global
      const globalIndex = records.indexOf(item);

      return (
        <TouchableOpacity
          style={[styles.row, index % 2 === 0 && styles.rowAlt]}
          onPress={() => setExpandedIndex(isExpanded ? null : index)}
          activeOpacity={0.7}
        >
          <View style={styles.rowMain}>
            <View style={[styles.familyDot, { backgroundColor: FAMILY_COLORS_SCI[item.Familia_Objetivo] || '#ccc' }]} />
            <Text style={styles.cellSpecies} numberOfLines={1}>{item.Especie}</Text>
            <Text style={styles.cellSmall}>{item.Habitat}</Text>
            <Text style={styles.cellNum}>{Math.round(item.Espora_Diametro_um)}</Text>
            <Text style={styles.cellNum}>{item.Suelo_pH.toFixed(1)}</Text>
          </View>

          {isExpanded && (
            <View style={styles.expandedContent}>
              <Text style={styles.expandedRow}>Familia: {item.Familia_Objetivo}</Text>
              <Text style={styles.expandedRow}>Latitud: {item.Latitud.toFixed(4)}</Text>
              <Text style={styles.expandedRow}>Longitud: {item.Longitud.toFixed(4)}</Text>
              <Text style={styles.expandedRow}>Altitud: {Math.round(item.Altitud)}m</Text>
              <Text style={styles.expandedRow}>Color: {item.Espora_Color}</Text>
              <Text style={styles.expandedRow}>Grosor Pared: {item.Espora_Grosor_Pared_um.toFixed(2)} um</Text>
              <Text style={styles.expandedRow}>Nitrogeno: {(item.Suelo_Nitrogeno_perc * 100).toFixed(1)}%</Text>
              <Text style={styles.expandedRow}>Textura: {item.Suelo_Textura}</Text>

              {/* Botones Editar / Eliminar */}
              <View style={styles.actionRow}>
                <Pressable style={styles.btnEdit} onPress={() => openEdit(globalIndex)}>
                  <Text style={styles.btnEditText}>✎ Editar</Text>
                </Pressable>
                <Pressable style={styles.btnDelete} onPress={() => handleDelete(globalIndex)}>
                  <Text style={styles.btnDeleteText}>✕ Eliminar</Text>
                </Pressable>
              </View>
            </View>
          )}
        </TouchableOpacity>
      );
    },
    [expandedIndex, records]
  );

  // ── Render principal ───────────────────────────────────────────────────────

  return (
    <View style={styles.container}>
      {/* Búsqueda */}
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar especie o familia..."
          value={search}
          onChangeText={setSearch}
          placeholderTextColor={THEME.textMuted}
        />
      </View>

      {/* Filtros */}
      <View style={styles.filtersRow}>
        <FilterChips label="Familia" options={FAMILIES} value={familyFilter} onChange={setFamilyFilter} />
      </View>
      <View style={styles.filtersRow}>
        <FilterChips label="Habitat" options={HABITATS} value={habitatFilter} onChange={setHabitatFilter} />
        <FilterChips label="Textura" options={TEXTURES} value={textureFilter} onChange={setTextureFilter} />
      </View>

      <Text style={styles.countText}>
        Mostrando {filteredData.length} de {records.length} registros
      </Text>

      {/* Cabecera de tabla */}
      <View style={styles.tableHeader}>
        <Text style={styles.headerCellDot}> </Text>
        <Pressable style={styles.headerCellSpecies} onPress={() => handleSort('Especie')}>
          <Text style={styles.headerText}>Especie {sortField === 'Especie' ? (sortAsc ? '▲' : '▼') : ''}</Text>
        </Pressable>
        <Pressable style={styles.headerCellSmall} onPress={() => handleSort('Habitat')}>
          <Text style={styles.headerText}>Habitat {sortField === 'Habitat' ? (sortAsc ? '▲' : '▼') : ''}</Text>
        </Pressable>
        <Pressable style={styles.headerCellNum} onPress={() => handleSort('Espora_Diametro_um')}>
          <Text style={styles.headerText}>Diam {sortField === 'Espora_Diametro_um' ? (sortAsc ? '▲' : '▼') : ''}</Text>
        </Pressable>
        <Pressable style={styles.headerCellNum} onPress={() => handleSort('Suelo_pH')}>
          <Text style={styles.headerText}>pH {sortField === 'Suelo_pH' ? (sortAsc ? '▲' : '▼') : ''}</Text>
        </Pressable>
      </View>

      {/* Lista */}
      <FlatList
        data={filteredData}
        renderItem={renderItem}
        keyExtractor={(_, i) => String(i)}
        style={styles.list}
        initialNumToRender={30}
        maxToRenderPerBatch={30}
        windowSize={10}
      />

      {/* FAB agregar */}
      <Pressable style={styles.fab} onPress={openAdd}>
        <Text style={styles.fabText}>+</Text>
      </Pressable>

      {/* Modal Add / Edit */}
      <RecordModal
        visible={modalVisible}
        form={form}
        isEdit={editingIndex !== null}
        onClose={() => setModalVisible(false)}
        onSave={handleSave}
        onChange={(field, value) => setForm((prev) => ({ ...prev, [field]: value }))}
      />
    </View>
  );
}

// ── Modal de formulario ──────────────────────────────────────────────────────

function RecordModal({
  visible, form, isEdit, onClose, onSave, onChange,
}: {
  visible: boolean;
  form: MicorrizaRecord;
  isEdit: boolean;
  onClose: () => void;
  onSave: () => void;
  onChange: (field: keyof MicorrizaRecord, value: any) => void;
}) {
  const availableSpecies = SPECIES_BY_FAMILY[form.Familia_Objetivo] || [];

  const setNum = (field: keyof MicorrizaRecord, val: string) => {
    const n = parseFloat(val);
    onChange(field, isNaN(n) ? 0 : n);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
      <View style={modal.overlay}>
        <View style={modal.container}>
          {/* Header */}
          <View style={modal.header}>
            <Text style={modal.title}>{isEdit ? 'Editar registro' : 'Nuevo registro'}</Text>
            <Pressable onPress={onClose}>
              <Text style={modal.closeBtn}>✕</Text>
            </Pressable>
          </View>

          <ScrollView
            style={modal.body}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Familia */}
            <Text style={modal.label}>Familia *</Text>
            <View style={modal.pickerRow}>
              {FAMILY_OPTIONS.map((f) => (
                <Pressable
                  key={f}
                  style={[modal.pickerChip, form.Familia_Objetivo === f && modal.pickerChipActive]}
                  onPress={() => {
                    onChange('Familia_Objetivo', f);
                    const spp = SPECIES_BY_FAMILY[f];
                    if (spp && !spp.includes(form.Especie)) onChange('Especie', spp[0]);
                  }}
                >
                  <Text style={[modal.pickerChipText, form.Familia_Objetivo === f && modal.pickerChipTextActive]}>
                    {f.substring(0, 8)}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Especie */}
            <Text style={modal.label}>Especie *</Text>
            <View style={modal.pickerRow}>
              {availableSpecies.map((s) => (
                <Pressable
                  key={s}
                  style={[modal.pickerChip, form.Especie === s && modal.pickerChipActive]}
                  onPress={() => onChange('Especie', s)}
                >
                  <Text style={[modal.pickerChipText, form.Especie === s && modal.pickerChipTextActive]}>
                    {s.split(' ')[1] || s}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Habitat */}
            <Text style={modal.label}>Habitat</Text>
            <View style={modal.pickerRow}>
              {HABITAT_OPTIONS.map((h) => (
                <Pressable
                  key={h}
                  style={[modal.pickerChip, form.Habitat === h && modal.pickerChipActive]}
                  onPress={() => onChange('Habitat', h)}
                >
                  <Text style={[modal.pickerChipText, form.Habitat === h && modal.pickerChipTextActive]}>{h}</Text>
                </Pressable>
              ))}
            </View>

            {/* Textura */}
            <Text style={modal.label}>Textura del Suelo</Text>
            <View style={modal.pickerRow}>
              {TEXTURA_OPTIONS.map((t) => (
                <Pressable
                  key={t}
                  style={[modal.pickerChip, form.Suelo_Textura === t && modal.pickerChipActive]}
                  onPress={() => onChange('Suelo_Textura', t)}
                >
                  <Text style={[modal.pickerChipText, form.Suelo_Textura === t && modal.pickerChipTextActive]}>{t}</Text>
                </Pressable>
              ))}
            </View>

            {/* Color espora */}
            <Text style={modal.label}>Color de Espora</Text>
            <View style={modal.pickerRow}>
              {COLOR_OPTIONS.map((c) => (
                <Pressable
                  key={c}
                  style={[modal.pickerChip, form.Espora_Color === c && modal.pickerChipActive]}
                  onPress={() => onChange('Espora_Color', c)}
                >
                  <Text style={[modal.pickerChipText, form.Espora_Color === c && modal.pickerChipTextActive]}>
                    {c.substring(0, 9)}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Campos numéricos */}
            <View style={modal.numGrid}>
              <NumField label="Latitud (-55–12)" value={form.Latitud} onChangeText={(v) => setNum('Latitud', v)} />
              <NumField label="Longitud (-80– -35)" value={form.Longitud} onChangeText={(v) => setNum('Longitud', v)} />
              <NumField label="Altitud (m)" value={form.Altitud} onChangeText={(v) => setNum('Altitud', v)} />
              <NumField label="pH Suelo (3.5–9)" value={form.Suelo_pH} onChangeText={(v) => setNum('Suelo_pH', v)} />
              <NumField label="Diametro Espora (um)" value={form.Espora_Diametro_um} onChangeText={(v) => setNum('Espora_Diametro_um', v)} />
              <NumField label="Grosor Pared (um)" value={form.Espora_Grosor_Pared_um} onChangeText={(v) => setNum('Espora_Grosor_Pared_um', v)} />
              <NumField label="Nitrogeno (%)" value={form.Suelo_Nitrogeno_perc} onChangeText={(v) => setNum('Suelo_Nitrogeno_perc', v)} />
            </View>

            {/* Gen ITS */}
            <Text style={modal.label}>Gen Region ITS</Text>
            <TextInput
              style={modal.input}
              value={form.Gen_Region_ITS}
              onChangeText={(v) => onChange('Gen_Region_ITS', v)}
              placeholderTextColor={THEME.textMuted}
            />

            <View style={{ height: 16 }} />
          </ScrollView>

          {/* Footer */}
          <View style={modal.footer}>
            <Pressable style={modal.btnCancel} onPress={onClose}>
              <Text style={modal.btnCancelText}>Cancelar</Text>
            </Pressable>
            <Pressable style={modal.btnSave} onPress={onSave}>
              <Text style={modal.btnSaveText}>{isEdit ? 'Guardar cambios' : 'Agregar'}</Text>
            </Pressable>
          </View>
        </View>
      </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function NumField({ label, value, onChangeText }: { label: string; value: number; onChangeText: (v: string) => void }) {
  return (
    <View style={modal.numField}>
      <Text style={modal.label}>{label}</Text>
      <TextInput
        style={modal.input}
        keyboardType="numeric"
        value={String(value)}
        onChangeText={onChangeText}
        placeholderTextColor={THEME.textMuted}
      />
    </View>
  );
}

// ── FilterChips ──────────────────────────────────────────────────────────────

function FilterChips({ label, options, value, onChange }: {
  label: string; options: string[]; value: string; onChange: (v: string) => void;
}) {
  return (
    <View style={styles.filterGroup}>
      <Text style={styles.filterLabel}>{label}:</Text>
      {options.map((opt) => (
        <Text key={opt} style={[styles.chip, value === opt && styles.chipActive]} onPress={() => onChange(opt)}>
          {opt === 'Todos' ? 'Todos' : opt.substring(0, 10)}
        </Text>
      ))}
    </View>
  );
}

// ── Estilos ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.bg },
  searchRow: { padding: THEME.spacing.md, paddingBottom: THEME.spacing.xs },
  searchInput: {
    backgroundColor: THEME.bgCard, borderRadius: THEME.radius.sm,
    paddingHorizontal: 14, paddingVertical: 10,
    fontSize: THEME.fontSize.base, borderWidth: 1, borderColor: THEME.border, color: THEME.textPrimary,
  },
  filtersRow: {
    flexDirection: 'row', paddingHorizontal: THEME.spacing.md,
    paddingVertical: THEME.spacing.xs, flexWrap: 'wrap', gap: THEME.spacing.sm,
  },
  filterGroup: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 4 },
  filterLabel: {
    fontSize: THEME.fontSize.sm, fontWeight: '700', color: THEME.textSecondary,
    marginRight: 4, textTransform: 'uppercase', letterSpacing: 0.5,
  },
  chip: {
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12,
    backgroundColor: THEME.bgSubtle, fontSize: THEME.fontSize.xs, color: THEME.textSecondary, overflow: 'hidden',
  },
  chipActive: { backgroundColor: THEME.accent, color: THEME.textOnDark },
  countText: { fontSize: THEME.fontSize.sm, color: THEME.textMuted, paddingHorizontal: THEME.spacing.md, paddingVertical: 6, fontStyle: 'italic' },
  tableHeader: {
    flexDirection: 'row', backgroundColor: THEME.bgDark,
    paddingVertical: 8, paddingHorizontal: THEME.spacing.md, alignItems: 'center',
  },
  headerCellDot: { width: 18 },
  headerCellSpecies: { flex: 3 },
  headerCellSmall: { flex: 2 },
  headerCellNum: { flex: 1.5, alignItems: 'flex-end' },
  headerText: { fontSize: THEME.fontSize.sm, fontWeight: '700', color: THEME.textOnDark, letterSpacing: 0.3 },
  list: { flex: 1 },
  row: { paddingHorizontal: THEME.spacing.md, paddingVertical: 8, borderBottomWidth: 0.5, borderBottomColor: THEME.borderLight },
  rowAlt: { backgroundColor: THEME.bgSubtle },
  rowMain: { flexDirection: 'row', alignItems: 'center' },
  familyDot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  cellSpecies: { flex: 3, fontSize: THEME.fontSize.sm, color: THEME.textPrimary },
  cellSmall: { flex: 2, fontSize: THEME.fontSize.sm, color: THEME.textSecondary },
  cellNum: { flex: 1.5, fontSize: THEME.fontSize.sm, color: THEME.textMuted, textAlign: 'right' },
  expandedContent: {
    paddingTop: 8, paddingLeft: 26,
    borderTopWidth: 0.5, borderTopColor: THEME.border, marginTop: 6,
  },
  expandedRow: { fontSize: THEME.fontSize.sm, color: THEME.textSecondary, lineHeight: 18 },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: 10, marginBottom: 4 },
  btnEdit: {
    flex: 1, paddingVertical: 7, borderRadius: THEME.radius.sm,
    backgroundColor: THEME.accent, alignItems: 'center',
  },
  btnEditText: { color: '#fff', fontSize: THEME.fontSize.sm, fontWeight: '700' },
  btnDelete: {
    flex: 1, paddingVertical: 7, borderRadius: THEME.radius.sm,
    backgroundColor: THEME.chart.red, alignItems: 'center',
  },
  btnDeleteText: { color: '#fff', fontSize: THEME.fontSize.sm, fontWeight: '700' },
  fab: {
    position: 'absolute', bottom: 20, right: 20,
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: THEME.accent, alignItems: 'center', justifyContent: 'center',
    shadowColor: THEME.shadow, shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3, shadowRadius: 6, elevation: 6,
  },
  fabText: { color: '#fff', fontSize: 28, lineHeight: 32, fontWeight: '300' },
});

const modal = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end', margin: 0 },
  container: {
    backgroundColor: THEME.bgCard, borderTopLeftRadius: 20, borderTopRightRadius: 20,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: THEME.spacing.lg, borderBottomWidth: 1, borderBottomColor: THEME.border,
  },
  title: { fontSize: THEME.fontSize.md, fontWeight: '700', color: THEME.textPrimary },
  closeBtn: { fontSize: 18, color: THEME.textMuted, padding: 4 },
  body: { paddingHorizontal: THEME.spacing.lg, paddingTop: THEME.spacing.md },
  label: { fontSize: THEME.fontSize.sm, fontWeight: '600', color: THEME.textSecondary, marginBottom: 6, marginTop: 12 },
  pickerRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  pickerChip: {
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 14,
    borderWidth: 1.5, borderColor: THEME.border, backgroundColor: THEME.bgSubtle,
  },
  pickerChipActive: { backgroundColor: THEME.accent, borderColor: THEME.accent },
  pickerChipText: { fontSize: THEME.fontSize.sm, color: THEME.textSecondary },
  pickerChipTextActive: { color: '#fff', fontWeight: '700' },
  numGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  numField: { width: '47%' },
  input: {
    backgroundColor: THEME.bgSubtle, borderRadius: THEME.radius.sm,
    paddingHorizontal: 12, paddingVertical: 8,
    fontSize: THEME.fontSize.base, borderWidth: 1, borderColor: THEME.border, color: THEME.textPrimary,
  },
  footer: {
    flexDirection: 'row', gap: 10, padding: THEME.spacing.lg,
    borderTopWidth: 1, borderTopColor: THEME.border,
  },
  btnCancel: {
    flex: 1, paddingVertical: 12, borderRadius: THEME.radius.sm,
    borderWidth: 1.5, borderColor: THEME.border, alignItems: 'center',
  },
  btnCancelText: { fontSize: THEME.fontSize.base, color: THEME.textSecondary, fontWeight: '600' },
  btnSave: {
    flex: 2, paddingVertical: 12, borderRadius: THEME.radius.sm,
    backgroundColor: THEME.accent, alignItems: 'center',
  },
  btnSaveText: { fontSize: THEME.fontSize.base, color: '#fff', fontWeight: '700' },
});
