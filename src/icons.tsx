import { Image } from 'react-native';

const artwork = {
  home: require('../assets/icons/home.png'),
  equipment: require('../assets/icons/equipment.png'),
  activity: require('../assets/icons/activity.png'),
  account: require('../assets/icons/account.png'),
  search: require('../assets/icons/search.png'),
  pin: require('../assets/icons/pin.png'),
  building: require('../assets/icons/building.png'),
  desk: require('../assets/icons/desk.png'),
  camera: require('../assets/icons/camera.png'),
  arrow: require('../assets/icons/arrow.png'),
  plus: require('../assets/icons/plus.png'),
  clock: require('../assets/icons/clock.png'),
  return: require('../assets/icons/return.png'),
};

export type IconName = keyof typeof artwork;

export function Icon({ name, color, size = 22 }: { name: IconName; color: string; size?: number }) {
  return <Image accessible={false} source={artwork[name]} style={{ width: size, height: size, tintColor: color }} />;
}
