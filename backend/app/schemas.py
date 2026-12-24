from pydantic import BaseModel, Field

class MachineReading(BaseModel):
    temperature: float = Field(ge=0, le=250, description="Machine temperature in °C")
    pressure: float = Field(ge=0, le=100, description="Operating pressure in bar")
    vibration: float = Field(ge=0, le=100, description="Vibration level in a consistent sensor unit")
    operating_hours: float = Field(ge=0, le=200000)
    maintenance_days: float = Field(ge=0, le=5000, description="Days since last maintenance")

class PredictionResponse(BaseModel):
    prediction: str
    risk_probability: float
    message: str
