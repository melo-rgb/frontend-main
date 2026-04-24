// Anome One dedicated ExchangeList block wrapper
import { ExchangeListBlock } from '../ExchangeListBlock';

export const AnomeOneExchangeListBlock: React.FC<React.ComponentProps<typeof ExchangeListBlock>> = (props) => {
    return <ExchangeListBlock {...props} />;
};
