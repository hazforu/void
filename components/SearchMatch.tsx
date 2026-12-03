import { StyleSheet, Text } from 'react-native';

export function SearchMatch({
  value,
  query,
  style,
  numberOfLines
}: {
  value: string;
  query: string;
  style: any;
  numberOfLines?: number;
}) {
  const term = query.trim();
  if (!term) {
    return (
      <Text style={style} numberOfLines={numberOfLines} ellipsizeMode="tail">
        {value}
      </Text>
    );
  }
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = value.split(new RegExp(`(${escaped})`, 'ig'));
  return (
    <Text style={style} numberOfLines={numberOfLines} ellipsizeMode="tail">
      {parts.map((part, index) =>
        part.toLowerCase() === term.toLowerCase() ? (
          <Text key={index} style={styles.highlight}>
            {part}
          </Text>
        ) : (
          part
        )
      )}
    </Text>
  );
}

const styles = StyleSheet.create({
  highlight: {
    color: '#F1C18F',
    backgroundColor: 'rgba(212, 163, 115, 0.16)'
  }
});
