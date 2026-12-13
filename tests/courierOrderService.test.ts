import { OrderService } from '../src/services/order.service';
import { SOCKET_ERROR_CODES } from '../src/config/constants';

describe('Courier order detail lookup & participant validation (HEX-41)', () => {
  it('resolves wrapped courier order payload with sender_id and validates customer', async () => {
    const service = new OrderService();
    const httpClient = (service as unknown as { httpClient: { get: jest.Mock } }).httpClient;

    const getSpy = jest.spyOn(httpClient, 'get').mockResolvedValueOnce({
      data: {
        data: {
          id: 41,
          order_number: 'HEX-41',
          status: 1,
          driver_id: 7,
          sender_id: 25,
          from_address: 'Bole Medhanialem',
          to_address: 'Kazanchis',
        },
      },
    } as never);

    const order = await service.validateOrderAndParticipant('41', '25', 'customer', undefined, 'courier');

    expect(getSpy).toHaveBeenCalledWith('/courirer-order/41', expect.any(Object));
    expect(order.id).toBe(41);
    expect(order.customerId).toBe('25');
    expect(order.driverId).toBe('7');

    await expect(
      service.validateOrderAndParticipant('41', '99', 'customer', undefined, 'courier')
    ).rejects.toMatchObject({ code: SOCKET_ERROR_CODES.CUSTOMER_MISMATCH });
  });

  it('resolves root-level courier order payload without data wrapper', async () => {
    const service = new OrderService();
    const httpClient = (service as unknown as { httpClient: { get: jest.Mock } }).httpClient;

    jest.spyOn(httpClient, 'get').mockResolvedValueOnce({
      data: {
        id: 42,
        order_number: 'HEX-42',
        status: '1',
        driver_id: '8',
        sender_id: '30',
        from_address: 'Piassa',
        to_address: 'Sarbet',
      },
    } as never);

    const order = await service.validateOrderAndParticipant('42', '30', 'customer', undefined, 'courier');
    expect(order.id).toBe(42);
    expect(order.customerId).toBe('30');
  });
});
