from pydantic import BaseModel, ConfigDict, Field
from typing import Optional, List
from uuid import UUID
from datetime import datetime
from schemas.product import ProductOut

# Upper bound per cart line. Stock is still checked separately; this only
# stops a single request asking for an implausible quantity.
MAX_QUANTITY_PER_LINE = 20

class OrderItemCreate(BaseModel):
    product_id: UUID
    # ge=1 is load-bearing: a negative quantity would subtract from the order
    # subtotal and inflate stock, which allowed near-free orders.
    quantity: int = Field(ge=1, le=MAX_QUANTITY_PER_LINE)
    size: Optional[str] = None
    color: Optional[str] = None

class OrderItemResponse(BaseModel):
    id: UUID
    product_id: Optional[UUID]
    quantity: int
    size: Optional[str]
    color: Optional[str]
    price_at_purchase: int
    product: Optional[ProductOut] = None
    
    model_config = ConfigDict(from_attributes=True)

class OrderCreate(BaseModel):
    shipping_name: str
    shipping_email: str
    shipping_phone: str
    shipping_flat: Optional[str] = None
    shipping_street: Optional[str] = None
    shipping_city: str
    shipping_state: str
    shipping_pincode: str
    notes: Optional[str] = None
    items: List[OrderItemCreate]

class OrderResponse(BaseModel):
    id: UUID
    user_id: Optional[UUID]
    subtotal: int
    shipping_cost: int
    total_amount: int
    status: str
    # Exposed so the admin UI can tell a genuinely paid order from one that
    # only reached PROCESSING: a real payment always has a payment id.
    payment_method: Optional[str] = None
    razorpay_order_id: Optional[str] = None
    razorpay_payment_id: Optional[str] = None
    shipping_name: str
    shipping_email: str
    shipping_phone: str
    shipping_flat: Optional[str] = None
    shipping_street: Optional[str] = None
    shipping_city: str
    shipping_state: str
    shipping_pincode: str
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    items: List[OrderItemResponse] = []

    model_config = ConfigDict(from_attributes=True)

class PaymentVerification(BaseModel):
    order_id: UUID
    razorpay_payment_id: str
    razorpay_order_id: str
    razorpay_signature: str

    model_config = ConfigDict(from_attributes=True)

class OrderStatusUpdate(BaseModel):
    status: str
