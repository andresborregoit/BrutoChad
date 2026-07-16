import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, Alert, Image } from 'react-native';
import { enviarNotificacion } from '../services/notifications';
import { imagenDeEjercicio } from '../services/exerciseLocalization';
import { useActionFeedback } from '../context/ActionFeedbackContext';
import { useLanguage } from '../i18n/LanguageContext';
import { C } from '../theme';

function CalisteniaImage({ item }) {
  const [remoteFailed, setRemoteFailed] = useState(false);
  const source = item.imageUrl && !remoteFailed
    ? { uri: item.imageUrl }
    : imagenDeEjercicio(item);

  return (
    <Image
      source={source}
      style={s.cardImagen}
      resizeMode="contain"
      onError={() => setRemoteFailed(true)}
    />
  );
}

// ── Rutinas por nivel ────────────────────────
const RUTINAS = {
  Principiante: [
    { id:'p1', nameKey:'calisthenics.pushups.name', series:'3 x 8',  imagenKey:'chest', imageUrl:'https://static.exercisedb.dev/media/13TpY4H.gif', descKey:'calisthenics.pushups.desc' },
    { id:'p2', nameKey:'calisthenics.squats.name', series:'3 x 12', imagenKey:'legs', imageUrl:'https://static.exercisedb.dev/media/1gFNTZV.gif', descKey:'calisthenics.squats.desc' },
    { id:'p3', nameKey:'calisthenics.plank.name', series:'3 x 20 seg', imagenKey:'abdominals', imageUrl:'https://static.exercisedb.dev/media/h1ezqSu.gif', descKey:'calisthenics.plank.desc' },
    { id:'p4', nameKey:'calisthenics.chairDips.name', series:'3 x 10', imagenKey:'triceps', imageUrl:'https://static.exercisedb.dev/media/7aVz15j.gif', descKey:'calisthenics.chairDips.desc' },
    { id:'p5', nameKey:'calisthenics.mountainClimbers.name', series:'3 x 20', imagenKey:'abdominals', imageUrl:'https://static.exercisedb.dev/media/RJgzwny.gif', descKey:'calisthenics.mountainClimbers.desc' },
  ],
  Intermedio: [
    { id:'i1', nameKey:'calisthenics.diamondPushups.name', series:'4 x 10', imagenKey:'triceps', imageUrl:'https://static.exercisedb.dev/media/1YB40kg.gif', descKey:'calisthenics.diamondPushups.desc' },
    { id:'i2', nameKey:'calisthenics.assistedPistol.name', series:'3 x 8', imagenKey:'legs', imageUrl:'https://static.exercisedb.dev/media/5bpPTHv.gif', descKey:'calisthenics.assistedPistol.desc' },
    { id:'i3', nameKey:'calisthenics.bandPullups.name',    series:'4 x 6', imagenKey:'back', imageUrl:'https://static.exercisedb.dev/media/0V2YQjW.gif', descKey:'calisthenics.bandPullups.desc' },
    { id:'i4', nameKey:'calisthenics.parallelDips.name',  series:'4 x 10', imagenKey:'triceps', imageUrl:'https://static.exercisedb.dev/media/05Cf2v8.gif', descKey:'calisthenics.parallelDips.desc' },
    { id:'i5', nameKey:'calisthenics.sidePlank.name',      series:'3 x 30 seg', imagenKey:'abdominals', imageUrl:'https://static.exercisedb.dev/media/5VXmnV5.gif', descKey:'calisthenics.sidePlank.desc' },
    { id:'i6', nameKey:'calisthenics.burpees.name',              series:'3 x 10', imagenKey:'legs', imageUrl:'https://static.exercisedb.dev/media/dK9394r.gif', descKey:'calisthenics.burpees.desc' },
  ],
  Avanzado: [
    { id:'a1', nameKey:'calisthenics.muscleUp.name',          series:'4 x 5', imagenKey:'back', imageUrl:'https://static.exercisedb.dev/media/yJUHKTn.gif', descKey:'calisthenics.muscleUp.desc' },
    { id:'a2', nameKey:'calisthenics.pistolSquat.name',       series:'4 x 8', imagenKey:'legs', imageUrl:'https://static.exercisedb.dev/media/5bpPTHv.gif', descKey:'calisthenics.pistolSquat.desc' },
    { id:'a3', nameKey:'calisthenics.oneArmPushup.name', series:'3 x 6', imagenKey:'chest', imageUrl:'https://static.exercisedb.dev/media/13TpY4H.gif', descKey:'calisthenics.oneArmPushup.desc' },
    { id:'a4', nameKey:'calisthenics.handstandPushup.name',  series:'3 x 5', imagenKey:'shoulders', imageUrl:'https://static.exercisedb.dev/media/rQxwMxO.gif', descKey:'calisthenics.handstandPushup.desc' },
    { id:'a5', nameKey:'calisthenics.lSit.name', series:'4 x 15 seg', imagenKey:'abdominals', imageUrl:'https://static.exercisedb.dev/media/UpWmA5E.gif', descKey:'calisthenics.lSit.desc' },
    { id:'a6', nameKey:'calisthenics.frontLever.name',        series:'3 x 8 seg', imagenKey:'back', imageUrl:'https://static.exercisedb.dev/media/PkCN2lv.gif', descKey:'calisthenics.frontLever.desc' },
  ],
};

const NIVELES = Object.keys(RUTINAS);
const NIVEL_KEYS = {
  Principiante: 'calisthenics.beginner',
  Intermedio: 'calisthenics.intermediate',
  Avanzado: 'calisthenics.advanced',
};

export default function CalisteniaScreen() {
  const { showActionFeedback } = useActionFeedback();
  const { language, t } = useLanguage();
  const [nivel, setNivel]         = useState('Principiante');
  const [completados, setCompletados] = useState({});

  async function toggleCompletado(id, nombre) {
    const yaCompletado = completados[id];
    const quedaCompletado = !yaCompletado;
    setCompletados((prev) => ({ ...prev, [id]: quedaCompletado }));
    showActionFeedback({
      title: quedaCompletado ? t('calisthenics.completedTitle') : t('calisthenics.pendingTitle'),
      message: quedaCompletado
        ? t('calisthenics.completedMessage', { name: nombre })
        : t('calisthenics.pendingMessage', { name: nombre }),
    });
    if (quedaCompletado) {
      try {
        await enviarNotificacion(
          t('calisthenics.completedTitle'),
          t('calisthenics.completedNotificationBody', { name: nombre })
        );
      } catch (notificationError) {
        console.warn('No se pudo enviar notificacion de ejercicio completado', notificationError?.code, notificationError?.message);
      }
    }
  }

  function resetear() {
    Alert.alert(t('calisthenics.resetTitle'), t('calisthenics.resetMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('calisthenics.reset'),
        onPress: () => {
          setCompletados({});
          showActionFeedback({
            title: t('calisthenics.resetDoneTitle'),
            message: t('calisthenics.resetDoneMessage'),
          });
        },
      },
    ]);
  }

  const ejercicios  = RUTINAS[nivel];
  const totalHechos = ejercicios.filter((e) => completados[e.id]).length;

  function renderEjercicio({ item }) {
    const hecho = completados[item.id];
    const nombre = t(item.nameKey);
    return (
      <TouchableOpacity style={[s.card, hecho && s.cardHecho]} onPress={() => toggleCompletado(item.id, nombre)}>
        <CalisteniaImage item={item} />
        <View style={s.cardHeader}>
          <View style={s.checkCircle}>
            {hecho && <Text style={s.check}>✓</Text>}
          </View>
          <View style={{ flex:1 }}>
            <Text style={[s.cardNombre, hecho && s.cardNombreHecho]}>{nombre}</Text>
            <Text style={s.cardSeries}>{language === 'en' ? item.series.replace('seg', 'sec') : item.series}</Text>
          </View>
        </View>
        <Text style={s.cardDesc}>{t(item.descKey)}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={s.container}>
      {/* Selector de nivel */}
      <Text style={s.label}>{t('calisthenics.level')}</Text>
      <View style={s.nivelRow}>
        {NIVELES.map((n) => (
          <TouchableOpacity
            key={n}
            style={[s.nivelBtn, nivel === n && s.nivelBtnOn]}
            onPress={() => { setNivel(n); setCompletados({}); }}
          >
            <Text style={[s.nivelTxt, nivel === n && s.nivelTxtOn]}>{t(NIVEL_KEYS[n]).toUpperCase()}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Barra de progreso */}
      <View style={s.progresoWrap}>
        <Text style={s.progresoTxt}>{t('calisthenics.completed', { done: totalHechos, total: ejercicios.length })}</Text>
        <TouchableOpacity onPress={resetear}>
          <Text style={s.resetTxt}>{t('calisthenics.reset').toUpperCase()}</Text>
        </TouchableOpacity>
      </View>
      <View style={s.barraFondo}>
        <View style={[s.barraRelleno, { width: `${(totalHechos / ejercicios.length) * 100}%` }]} />
      </View>

      {/* Lista de ejercicios */}
      <FlatList
        data={ejercicios}
        keyExtractor={(i) => i.id}
        renderItem={renderEjercicio}
        contentContainerStyle={s.list}
      />
    </View>
  );
}

const s = StyleSheet.create({
  container:      { flex:1, backgroundColor:C.bg, padding:16 },
  label:          { color:C.textMuted, fontSize:10, marginBottom:10, textTransform:'uppercase', letterSpacing:2 },
  nivelRow:       { flexDirection:'row', gap:8, marginBottom:20 },
  nivelBtn:       { flex:1, paddingVertical:10, borderRadius:6, backgroundColor:C.bgCard,
                    alignItems:'center', borderWidth:1, borderColor:C.border },
  nivelBtnOn:     { backgroundColor:C.btnBg, borderColor:C.btnBg },
  nivelTxt:       { color:C.textMuted, fontSize:10, fontWeight:'800', letterSpacing:1 },
  nivelTxtOn:     { color:C.btnText },
  progresoWrap:   { flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginBottom:8 },
  progresoTxt:    { color:C.textSecondary, fontSize:12 },
  resetTxt:       { color:C.textMuted, fontSize:10, letterSpacing:1 },
  barraFondo:     { height:3, backgroundColor:C.bgCard, borderRadius:2, marginBottom:20 },
  barraRelleno:   { height:3, backgroundColor:C.btnBg, borderRadius:2 },
  card:           { backgroundColor:C.bgCard, borderRadius:10, padding:16, marginBottom:10,
                    borderWidth:1, borderColor:C.border },
  cardImagen:     { width:'100%', height:148, borderRadius:8, marginBottom:12, backgroundColor:'#ffffff' },
  cardHecho:      { opacity:0.5, borderColor:C.borderLight },
  cardHeader:     { flexDirection:'row', alignItems:'center', gap:12, marginBottom:8 },
  checkCircle:    { width:28, height:28, borderRadius:14, borderWidth:2, borderColor:C.borderLight,
                    alignItems:'center', justifyContent:'center', backgroundColor:C.bgInput },
  check:          { color:C.textPrimary, fontSize:14, fontWeight:'bold' },
  cardNombre:     { color:C.textPrimary, fontSize:14, fontWeight:'800', letterSpacing:0.5 },
  cardNombreHecho:{ textDecorationLine:'line-through', color:C.textMuted },
  cardSeries:     { color:C.textSecondary, fontSize:11, marginTop:2 },
  cardDesc:       { color:C.textMuted, fontSize:12, lineHeight:18 },
  list:           { paddingBottom:96 },
});
