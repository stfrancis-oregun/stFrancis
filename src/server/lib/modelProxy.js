import { isLocalDb } from './dbState.js';
import { createLocalModel } from './localModel.js';

/**
 * Wraps a Mongoose model so all queries/saves transparently delegate to
 * a local JSON-backed collection when MongoDB is unavailable.
 */
export const withLocalFallback = (collectionName, MongooseModel) => {
  const LocalModel = createLocalModel(collectionName, MongooseModel);

  const getTarget = () => (isLocalDb() ? LocalModel : MongooseModel);

  const ProxyModel = new Proxy(MongooseModel, {
    construct(_target, args) {
      const ActiveModel = getTarget();
      return new ActiveModel(...args);
    },
    get(target, prop, receiver) {
      // Static schema helpers (e.g. getContactInfo, getFooterSettings, getHeroContent)
      // are defined on MongooseModel and use `this`, so bind `this` to ProxyModel.
      if (typeof target[prop] === 'function' && !(prop in LocalModel)) {
        return target[prop].bind(ProxyModel);
      }

      const active = getTarget();
      const value = active[prop];
      if (typeof value === 'function') {
        return value.bind(active);
      }
      return Reflect.get(active, prop, receiver);
    },
  });

  return ProxyModel;
};
